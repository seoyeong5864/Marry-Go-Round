# 매칭 라운드 RabbitMQ 메시지 스키마 (ai-matching-api-spec.md §5)
from __future__ import annotations

from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

EVENT_MATCHING_ROUND_REQUESTED = "MATCHING_ROUND_REQUESTED"
EVENT_MATCHING_ROUND_COMPLETED = "MATCHING_ROUND_COMPLETED"
EVENT_MATCHING_ROUND_FAILED = "MATCHING_ROUND_FAILED"

SexLiteral = Literal["MALE", "FEMALE"]
SlotLiteral = Literal["WEEKEND", "WEEKDAY"]


class MatchingApplicant(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user_id: UUID
    sex: SexLiteral


class MatchingRoundRequested(BaseModel):
    model_config = ConfigDict(extra="forbid")

    event: Literal["MATCHING_ROUND_REQUESTED"]
    occurred_at: datetime
    session_participants_id: int = Field(..., ge=1)
    application_slot: SlotLiteral
    applicants: list[MatchingApplicant] = Field(default_factory=list)

    @field_validator("session_participants_id", mode="before")
    @classmethod
    def coerce_session_id(cls, v: object) -> int:
        if isinstance(v, str):
            return int(v)
        if isinstance(v, int):
            return v
        raise TypeError("session_participants_id must be int or decimal string")
