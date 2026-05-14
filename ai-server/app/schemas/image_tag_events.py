# RabbitMQ 이미지 태그 이벤트 메시지 검증 (ai-api-spec.md §2)
from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, field_validator

EVENT_IMAGE_TAG_REQUESTED = "IMAGE_TAG_REQUESTED"
EVENT_IMAGE_TAG_DELETED = "IMAGE_TAG_DELETED"

SourceLiteral = Literal["SIGNUP", "PROFILE_UPDATE"]


class ImageTagRequestedEvent(BaseModel):
    event: Literal["IMAGE_TAG_REQUESTED"]
    occurred_at: datetime
    request_id: UUID
    user_id: UUID
    image_id: int = Field(..., ge=1)
    image_url: str = Field(..., min_length=8, max_length=2048)
    source: SourceLiteral

    @field_validator("image_url")
    @classmethod
    def url_scheme(cls, v: str) -> str:
        if not (v.startswith("http://") or v.startswith("https://")):
            raise ValueError("image_url must be http(s)")
        return v


class ImageTagDeletedEvent(BaseModel):
    event: Literal["IMAGE_TAG_DELETED"]
    occurred_at: datetime
    request_id: UUID
    user_id: UUID
    image_id: int = Field(..., ge=1)
