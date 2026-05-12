# 이미지 -> 태그 추출 파이프라인. 화이트리스트 정규화 책임도 같이 가진다.
from __future__ import annotations

import json
import logging
import time
from pathlib import Path
from typing import Any

from app.core.config import Settings
from app.core.vlm_client import OllamaClient, VlmError
from app.services.image_loader import ImageLoadError, load_image_as_base64

logger = logging.getLogger(__name__)

CATEGORIES: list[str] = [
    "아웃도어",
    "감성카페",
    "반려동물",
    "미니멀리스트",
    "헬스/운동",
    "맛집탐방",
    "여행",
    "음악/공연",
    "패션/뷰티",
    "게임/덕질",
]
_CATEGORY_SET = set(CATEGORIES)
MAX_TAGS = 3

_PROMPT_PATH = Path(__file__).resolve().parents[2] / "prompts" / "tag_extraction.txt"


def build_prompt() -> str:
    template = _PROMPT_PATH.read_text(encoding="utf-8")
    categories_literal = json.dumps(CATEGORIES, ensure_ascii=False)
    return template.replace("{categories}", categories_literal)


def normalize_tags(raw: Any) -> list[str]:
    """모델 응답을 화이트리스트로 정규화. 잘못된 입력은 빈 리스트."""
    if not isinstance(raw, dict):
        return []
    candidates = raw.get("tags")
    if not isinstance(candidates, list):
        return []

    result: list[str] = []
    seen: set[str] = set()
    for item in candidates:
        if not isinstance(item, str):
            continue
        tag = item.strip()
        if tag in _CATEGORY_SET and tag not in seen:
            result.append(tag)
            seen.add(tag)
            if len(result) >= MAX_TAGS:
                break
    return result


class TagService:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client = OllamaClient(
            base_url=settings.ollama_base_url,
            model=settings.ollama_model,
            timeout_sec=settings.ollama_timeout_sec,
        )

    async def analyze(self, image_url: str) -> tuple[list[str], int]:
        """이미지 URL 한 장에 대해 정규화된 태그와 경과 시간(ms)을 반환."""
        started = time.perf_counter()
        image_b64 = await load_image_as_base64(
            image_url,
            download_timeout_sec=self._settings.image_download_timeout_sec,
            max_edge_px=self._settings.image_max_edge_px,
        )
        raw = await self._client.generate_tags(image_b64, build_prompt())
        tags = normalize_tags(raw)
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        logger.info("Tagged image url=%s tags=%s elapsed_ms=%d", image_url, tags, elapsed_ms)
        return tags, elapsed_ms


__all__ = ["TagService", "CATEGORIES", "MAX_TAGS", "build_prompt", "normalize_tags", "ImageLoadError", "VlmError"]
