# 이미지 2단 태깅: 1) 비전 디테일 자유 생성 2) 텍스트 상위 매핑
from __future__ import annotations

import json
import logging
import time
from pathlib import Path

from app.core.config import Settings
from app.core.vlm_client import OllamaClient, VlmError
from app.domain.tag_taxonomy import (
    MAX_DETAIL_TAGS,
    MAX_PARENT_TAGS,
    normalize_tags_detail,
    resolve_parent_tags,
    build_parent_guide_lines,
)
from app.services.image_loader import ImageLoadError, load_image_as_base64

logger = logging.getLogger(__name__)

_PROMPTS_DIR = Path(__file__).resolve().parents[2] / "prompts"
_DETAIL_PROMPT_PATH = _PROMPTS_DIR / "tag_extraction_detail.txt"
_PARENT_PROMPT_PATH = _PROMPTS_DIR / "tag_extraction_parent.txt"


def build_detail_prompt() -> str:
    template = _DETAIL_PROMPT_PATH.read_text(encoding="utf-8")
    return template.replace("{max_detail_tags}", str(MAX_DETAIL_TAGS))


def build_parent_prompt(tags_detail: list[str]) -> str:
    template = _PARENT_PROMPT_PATH.read_text(encoding="utf-8")
    return (
        template.replace("{tags_detail_json}", json.dumps(tags_detail, ensure_ascii=False))
        .replace("{max_parent_tags}", str(MAX_PARENT_TAGS))
        .replace("{parent_guide}", build_parent_guide_lines())
    )


def build_prompt() -> str:
    """하위 호환: 1단 디테일 프롬프트."""
    return build_detail_prompt()


class TagService:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._client = OllamaClient(
            base_url=settings.ollama_base_url,
            model=settings.ollama_model,
            timeout_sec=settings.ollama_timeout_sec,
        )

    async def analyze(self, image_url: str) -> tuple[list[str], list[str], int]:
        """이미지 URL -> (상위 tags, 하위 tags_detail, 경과 ms). 2단 Ollama 호출."""
        started = time.perf_counter()
        image_b64 = await load_image_as_base64(
            image_url,
            download_timeout_sec=self._settings.image_download_timeout_sec,
            max_edge_px=self._settings.image_max_edge_px,
        )

        raw_detail = await self._client.generate_tags(image_b64, build_detail_prompt())
        tags_detail = normalize_tags_detail(raw_detail)

        if not tags_detail:
            elapsed_ms = int((time.perf_counter() - started) * 1000)
            logger.info(
                "Tagged image url=%s tags=[] tags_detail=[] elapsed_ms=%d (detail empty)",
                image_url,
                elapsed_ms,
            )
            return [], [], elapsed_ms

        raw_parent = await self._client.generate_text_json(build_parent_prompt(tags_detail))
        tags = resolve_parent_tags(tags_detail, raw_parent)

        elapsed_ms = int((time.perf_counter() - started) * 1000)
        logger.info(
            "Tagged image url=%s tags=%s tags_detail=%s elapsed_ms=%d",
            image_url,
            tags,
            tags_detail,
            elapsed_ms,
        )
        return tags, tags_detail, elapsed_ms


__all__ = [
    "TagService",
    "build_prompt",
    "build_detail_prompt",
    "build_parent_prompt",
    "ImageLoadError",
    "VlmError",
]
