# Ollama VLM HTTP 클라이언트 (JSON mode 강제)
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

    async def generate_tags(self, image_base64: str, prompt: str) -> dict[str, Any]:
        """이미지 한 장 + 프롬프트로 Ollama 호출. JSON으로 파싱한 dict를 반환."""
        payload = {
            "model": self._model,
            "prompt": prompt,
            "images": [image_base64],
            "format": "json",
            "stream": False,
            "options": {"temperature": 0.2},
        }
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
