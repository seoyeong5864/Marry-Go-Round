# 이미지 -> 하위 태그 추출 후 상위 태그 자동 매핑
from __future__ import annotations

import json
import logging
import time
from pathlib import Path

from app.core.config import Settings
from app.core.vlm_client import OllamaClient, VlmError
from app.domain.tag_taxonomy import (
    DETAIL_WHITELIST,
    MAX_DETAIL_TAGS,
    analyze_vlm_response,
    build_detail_guide_lines,
)
from app.services.image_loader import ImageLoadError, load_image_as_base64

logger = logging.getLogger(__name__)

_PROMPT_PATH = Path(__file__).resolve().parents[2] / "prompts" / "tag_extraction.txt"


def build_prompt() -> str:
    template = _PROMPT_PATH.read_text(encoding="utf-8")
    whitelist_literal = json.dumps(sorted(DETAIL_WHITELIST), ensure_ascii=False)
    return (
        template.replace("{detail_guide}", build_detail_guide_lines())
        .replace("{detail_whitelist}", whitelist_literal)
        .replace("{max_detail_tags}", str(MAX_DETAIL_TAGS))
    )


class TagService:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client = OllamaClient(
            base_url=settings.ollama_base_url,
            model=settings.ollama_model,
            timeout_sec=settings.ollama_timeout_sec,
        )

    async def analyze(self, image_url: str) -> tuple[list[str], list[str], int]:
        """이미지 URL 한 장에 대해 (상위 tags, 하위 tags_detail, 경과 ms) 반환."""
        started = time.perf_counter()
        image_b64 = await load_image_as_base64(
            image_url,
            download_timeout_sec=self._settings.image_download_timeout_sec,
            max_edge_px=self._settings.image_max_edge_px,
        )
        raw = await self._client.generate_tags(image_b64, build_prompt())
        tags, tags_detail = analyze_vlm_response(raw)
        elapsed_ms = int((time.perf_counter() - started) * 1000)
        logger.info(
            "Tagged image url=%s tags=%s tags_detail=%s elapsed_ms=%d",
            image_url,
            tags,
            tags_detail,
            elapsed_ms,
        )
        return tags, tags_detail, elapsed_ms


__all__ = ["TagService", "build_prompt", "ImageLoadError", "VlmError"]
