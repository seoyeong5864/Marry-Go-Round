# 단일 이미지 동기 태그 분석 라우터 (PR 1 검증용, 운영에서는 호출하지 않음)
from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import Settings, get_settings
from app.schemas.tag import TagRequest, TagResponse
from app.services.tag_service import ImageLoadError, TagService, VlmError

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post(
    "/tag",
    response_model=TagResponse,
    summary="단일 이미지 태그 분석 (검증용)",
)
async def tag_image(req: TagRequest, settings: Settings = Depends(get_settings)) -> TagResponse:
    service = TagService(settings)
    try:
        tags, elapsed_ms = await service.analyze(str(req.image_url))
    except ImageLoadError as e:
        logger.warning("Image load failed: %s", e)
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except VlmError as e:
        logger.warning("VLM call failed: %s", e)
        raise HTTPException(status_code=status.HTTP_504_GATEWAY_TIMEOUT, detail=str(e))

    return TagResponse(
        image_id=req.image_id,
        user_id=req.user_id,
        tags=tags,
        elapsed_ms=elapsed_ms,
    )
