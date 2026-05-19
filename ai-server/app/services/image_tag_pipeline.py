# DB 연결 위에서 이미지 태그 분석 파이프라인 (HTTP 동기 API·RabbitMQ 워커 공용)
from __future__ import annotations

import logging
from uuid import UUID

import asyncpg

from app.core.config import Settings
from app.repositories import image_tag_repo
from app.services.tag_service import ImageLoadError, TagService, VlmError

logger = logging.getLogger(__name__)


class TransientTagError(Exception):
    """일시적 오류. 워커는 NACK(requeue=false) 후 DLQ로 보낸다."""


def vlm_error_is_transient(err: VlmError) -> bool:
    t = str(err).lower()
    if "timeout" in t:
        return True
    if "request failed" in t:
        return True
    for code in ("502", "503", "504"):
        if f"http {code}" in t or f"http {code}:" in t:
            return True
    return False


async def run_tag_pipeline_with_db(
    conn: asyncpg.Connection,
    settings: Settings,
    *,
    image_id: UUID,
    user_id: UUID,
    image_url: str,
    for_worker: bool,
) -> tuple[list[str], list[str], int] | None:
    """PENDING → 분석 → COMPLETED 또는 FAILED.
    - HTTP(for_worker=False): 성공 시 (tags, tags_detail, ms), 실패 시 upsert_failed 후 예외 재전파.
    - 워커(for_worker=True): 성공 시 (tags, tags_detail, ms), 데이터 오류 시 FAILED 기록 후 None, 일시적 Vlm만 TransientTagError.
    """
    await image_tag_repo.upsert_pending(
        conn,
        image_id=image_id,
        user_id=user_id,
        image_url=image_url,
    )
    service = TagService(settings)
    try:
        tags, tags_detail, elapsed_ms = await service.analyze(image_url)
    except ImageLoadError as e:
        await image_tag_repo.upsert_failed(
            conn,
            image_id=image_id,
            user_id=user_id,
            image_url=image_url,
            error_message=str(e),
        )
        if for_worker:
            logger.warning(
                "tag worker image load failed image_id=%s detail=%s",
                image_id,
                e,
            )
            return None
        raise
    except VlmError as e:
        if for_worker and vlm_error_is_transient(e):
            logger.warning("tag worker transient VLM error image_id=%s detail=%s", image_id, e)
            raise TransientTagError(str(e)) from e
        await image_tag_repo.upsert_failed(
            conn,
            image_id=image_id,
            user_id=user_id,
            image_url=image_url,
            error_message=str(e),
        )
        if for_worker:
            logger.warning("tag worker VLM failed (ack) image_id=%s detail=%s", image_id, e)
            return None
        raise
    await image_tag_repo.upsert_completed(
        conn,
        image_id=image_id,
        user_id=user_id,
        image_url=image_url,
        tags=tags,
        tags_detail=tags_detail,
    )
    return tags, tags_detail, elapsed_ms
