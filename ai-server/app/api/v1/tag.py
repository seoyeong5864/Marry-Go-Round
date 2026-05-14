# 단일 이미지 동기 태그 분석 라우터 (PR 1 검증용, 운영에서는 호출하지 않음)
from __future__ import annotations

import logging

import asyncpg
from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.core.config import Settings, get_settings
from app.repositories import image_tag_repo
from app.schemas.tag import TagRequest, TagResponse
from app.services.tag_service import ImageLoadError, TagService, VlmError

logger = logging.getLogger(__name__)

router = APIRouter()


def _pool(request: Request) -> asyncpg.Pool | None:
    return getattr(request.app.state, "db_pool", None)


@router.post(
    "/tag",
    response_model=TagResponse,
    summary="단일 이미지 태그 분석 (검증용)",
)
async def tag_image(
    req: TagRequest,
    request: Request,
    settings: Settings = Depends(get_settings),
) -> TagResponse:
    pool = _pool(request)
    image_url = str(req.image_url)
    service = TagService(settings)

    if pool is not None:
        try:
            async with pool.acquire() as conn:
                await image_tag_repo.upsert_pending(
                    conn,
                    image_id=req.image_id,
                    user_id=req.user_id,
                    image_url=image_url,
                )
        except Exception:
            logger.exception("upsert_pending failed image_id=%s", req.image_id)
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="태그 저장 준비(DB)에 실패했습니다.",
            )

    try:
        tags, elapsed_ms = await service.analyze(image_url)
    except ImageLoadError as e:
        logger.warning("Image load failed: %s", e)
        if pool is not None:
            try:
                async with pool.acquire() as conn:
                    await image_tag_repo.upsert_failed(
                        conn,
                        image_id=req.image_id,
                        user_id=req.user_id,
                        image_url=image_url,
                        error_message=str(e),
                    )
            except Exception:
                logger.exception("upsert_failed after ImageLoadError image_id=%s", req.image_id)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except VlmError as e:
        logger.warning("VLM call failed: %s", e)
        if pool is not None:
            try:
                async with pool.acquire() as conn:
                    await image_tag_repo.upsert_failed(
                        conn,
                        image_id=req.image_id,
                        user_id=req.user_id,
                        image_url=image_url,
                        error_message=str(e),
                    )
            except Exception:
                logger.exception("upsert_failed after VlmError image_id=%s", req.image_id)
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail=str(e))

    if pool is not None:
        try:
            async with pool.acquire() as conn:
                await image_tag_repo.upsert_completed(
                    conn,
                    image_id=req.image_id,
                    user_id=req.user_id,
                    image_url=image_url,
                    tags=tags,
                )
        except Exception:
            logger.exception("upsert_completed failed image_id=%s", req.image_id)
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="태그 결과 저장(DB)에 실패했습니다.",
            )

    return TagResponse(
        image_id=req.image_id,
        user_id=req.user_id,
        tags=tags,
        elapsed_ms=elapsed_ms,
    )
