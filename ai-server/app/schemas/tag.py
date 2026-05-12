# 태그 분석 API의 요청/응답 스키마
from __future__ import annotations

from pydantic import BaseModel, Field, HttpUrl


class TagRequest(BaseModel):
    image_id: int = Field(..., description="user_images.id", examples=[9876])
    user_id: int = Field(..., description="users.id", examples=[104])
    image_url: HttpUrl = Field(..., description="S3에서 다운로드 가능한 이미지 URL")


class TagResponse(BaseModel):
    image_id: int
    user_id: int
    tags: list[str]
    elapsed_ms: int
