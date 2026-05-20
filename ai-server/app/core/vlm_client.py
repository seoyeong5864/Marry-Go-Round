# Ollama VLM/LLM HTTP 클라이언트 (JSON mode)
from __future__ import annotations

import json
import logging
from typing import Any

import httpx

logger = logging.getLogger(__name__)


class VlmError(Exception):
    """VLM 호출/응답 처리 실패."""


class OllamaClient:
    def __init__(self, base_url: str, model: str, timeout_sec: int) -> None:
        self._base_url = base_url.rstrip("/")
        self._model = model
        self._timeout = httpx.Timeout(timeout_sec)

    async def generate_json(
        self,
        prompt: str,
        *,
        image_base64: str | None = None,
        temperature: float = 0.25,
        num_predict: int | None = None,
    ) -> dict[str, Any]:
        options: dict[str, Any] = {"temperature": temperature}
        if num_predict is not None:
            options["num_predict"] = num_predict

        payload: dict[str, Any] = {
            "model": self._model,
            "prompt": prompt,
            "format": "json",
            "stream": False,
            "options": options,
        }
        if image_base64:
            payload["images"] = [image_base64]

        url = f"{self._base_url}/api/generate"

        try:
            async with httpx.AsyncClient(timeout=self._timeout) as client:
                resp = await client.post(url, json=payload)
                resp.raise_for_status()
                data = resp.json()
        except httpx.TimeoutException as e:
            raise VlmError(f"Ollama timeout after {self._timeout}") from e
        except httpx.HTTPStatusError as e:
            raise VlmError(f"Ollama HTTP {e.response.status_code}: {e.response.text}") from e
        except httpx.HTTPError as e:
            raise VlmError(f"Ollama request failed: {e}") from e

        response_text = data.get("response", "")
        if not response_text:
            logger.warning("Ollama returned empty response: %s", data)
            return {}

        try:
            return json.loads(response_text)
        except json.JSONDecodeError:
            logger.warning("Ollama response is not valid JSON: %r", response_text)
            return {}

    async def generate_tags(self, image_base64: str, prompt: str) -> dict[str, Any]:
        """이미지 + 프롬프트 (1단 디테일 추출용)."""
        return await self.generate_json(prompt, image_base64=image_base64, temperature=0.3)

    async def generate_text_json(self, prompt: str, *, temperature: float = 0.1) -> dict[str, Any]:
        """텍스트만 (2단 상위 매핑용)."""
        return await self.generate_json(prompt, temperature=temperature, num_predict=128)

    async def embed(self, inputs: list[str]) -> list[list[float]]:
        """Ollama 임베딩 호출. 입력 순서대로 embedding 벡터 목록을 반환.

        Ollama 버전에 따라 임베딩 API가 `/api/embed` 또는 `/api/embeddings`로 다를 수 있다.
        - 1차: `/api/embed`에 batch 요청 (input=list[str])
        - 폴백: `/api/embeddings`로 단건 반복 (prompt=str)
        """

        async def _parse_vectors(data: Any) -> list[list[float]]:
            if not isinstance(data, dict):
                return []
            if isinstance(data.get("embeddings"), list):
                return [e for e in data["embeddings"] if isinstance(e, list)]
            if isinstance(data.get("embedding"), list):
                return [data["embedding"]]
            return []

        if not inputs:
            return []

        # 과도한 배치로 타임아웃이 나는 것을 방지하기 위해 chunk 처리
        chunk_size = 16
        out: list[list[float]] = []

        async with httpx.AsyncClient(timeout=self._timeout) as client:
            for i in range(0, len(inputs), chunk_size):
                chunk = inputs[i : i + chunk_size]

                # 1) /api/embed (batch)
                try:
                    url = f"{self._base_url}/api/embed"
                    payload: dict[str, Any] = {"model": self._model, "input": chunk}
                    r = await client.post(url, json=payload)
                    if r.status_code == 400:
                        raise httpx.HTTPStatusError(
                            f"/api/embed rejected payload: {r.text}",
                            request=r.request,
                            response=r,
                        )
                    r.raise_for_status()
                    vectors = await _parse_vectors(r.json())
                    if vectors:
                        out.extend(vectors)
                        continue
                except httpx.HTTPError as e:
                    logger.warning("Ollama /api/embed failed; fallback to /api/embeddings err=%s", e)

                # 2) /api/embeddings (single)
                url2 = f"{self._base_url}/api/embeddings"
                for text in chunk:
                    payload2: dict[str, Any] = {"model": self._model, "prompt": text}
                    r2 = await client.post(url2, json=payload2)
                    r2.raise_for_status()
                    vectors2 = await _parse_vectors(r2.json())
                    if vectors2:
                        out.extend(vectors2[:1])
                    else:
                        out.append([])

        return out
