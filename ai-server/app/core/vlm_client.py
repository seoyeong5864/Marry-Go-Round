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
        """Ollama /api/embed 호출. 입력 순서대로 embedding 벡터 목록을 반환."""
        url = f"{self._base_url}/api/embed"
        payload: dict[str, Any] = {"model": self._model, "input": inputs}
        async with httpx.AsyncClient(timeout=self._timeout) as client:
            r = await client.post(url, json=payload)
            r.raise_for_status()
            data = r.json()
        if isinstance(data, dict):
            # 단일 입력이면 embedding, 다중이면 embeddings
            if isinstance(data.get("embeddings"), list):
                return [e for e in data["embeddings"] if isinstance(e, list)]
            if isinstance(data.get("embedding"), list):
                return [data["embedding"]]
        return []
