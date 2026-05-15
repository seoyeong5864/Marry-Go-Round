# 매칭 라운드 완료 결과 저장·조회로 session_participants_id 멱등 처리
from __future__ import annotations

import json
from typing import Any
from uuid import UUID

import asyncpg


async def fetch_completed_payload(
    conn: asyncpg.Connection,
    session_participants_id: UUID,
) -> dict[str, Any] | None:
    row = await conn.fetchrow(
        """
        SELECT completed_payload
        FROM matching_processed_rounds
        WHERE session_participants_id = $1
        """,
        session_participants_id,
    )
    if row is None:
        return None
    raw = row["completed_payload"]
    if isinstance(raw, dict):
        return raw
    if isinstance(raw, str):
        return json.loads(raw)
    return json.loads(json.dumps(raw, default=str))


async def insert_completed_payload(
    conn: asyncpg.Connection,
    session_participants_id: UUID,
    application_slot: str,
    completed_payload: dict[str, Any],
) -> None:
    await conn.execute(
        """
        INSERT INTO matching_processed_rounds (session_participants_id, application_slot, completed_payload)
        VALUES ($1, $2, $3::jsonb)
        """,
        session_participants_id,
        application_slot,
        json.dumps(completed_payload, default=str, ensure_ascii=False),
    )
