# 태그 분석 API의 요청/응답 스키마
from __future__ import annotations

from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

_TAG_EXAMPLE_USER = UUID("7c9e6679-7425-40de-944b-e07fc1f90ae7")
_TAG_EXAMPLE_IMAGE = UUID("a1b2c3d4-e5f6-4789-a012-345678901234")


class TagRequest(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "image_id": str(_TAG_EXAMPLE_IMAGE),
                    "user_id": str(_TAG_EXAMPLE_USER),
                    "image_url": "https://cdn.example.com/users/7c9e6679/img1.jpg",
                }
            ]
        }
    )

    image_id: UUID = Field(
        ...,
        description="user_images.id (RFC 4122 문자열, OpenAPI에서는 string format: uuid)",
        examples=[_TAG_EXAMPLE_IMAGE],
    )
    user_id: UUID = Field(
        ...,
        description="users.id (RFC 4122 문자열, OpenAPI에서는 string format: uuid)",
        examples=[_TAG_EXAMPLE_USER],
    )
    image_url: HttpUrl = Field(
        ...,
        description="S3 등에서 다운로드 가능한 HTTPS 이미지 URL",
        examples=["https://cdn.example.com/users/7c9e6679/img1.jpg"],
    )


class TagResponse(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "examples": [
                {
                    "image_id": str(_TAG_EXAMPLE_IMAGE),
                    "user_id": str(_TAG_EXAMPLE_USER),
                    "tags": ["감성카페", "반려동물"],
                    "tags_detail": ["로스터리카페", "강아지"],
                    "elapsed_ms": 12345,
                }
            ]
        }
    )

    image_id: UUID = Field(..., examples=[_TAG_EXAMPLE_IMAGE])
    user_id: UUID = Field(..., examples=[_TAG_EXAMPLE_USER])
    tags: list[str] = Field(
        ...,
        description="상위 카테고리(매칭용). 알려진 디테일 태그에만 자동 매핑되며, 없으면 빈 배열.",
        examples=[["감성카페", "반려동물"]],
    )
    tags_detail: list[str] = Field(
        default_factory=list,
        description="VLM이 생성한 디테일 태그(자유 형식, 최대 3개). 표시·분석용.",
        examples=[["로스터리카페", "강아지"]],
    )
    elapsed_ms: int = Field(..., examples=[12345])
