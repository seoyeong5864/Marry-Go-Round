# user_image_tags 행에 대한 upsert 및 image_id 기준 삭제
from __future__ import annotations

import json
from uuid import UUID

import asyncpg

STATUS_PENDING = "PENDING"
STATUS_COMPLETED = "COMPLETED"
STATUS_FAILED = "FAILED"

_MAX_ERR = 4000


def _truncate(msg: str) -> str:
    if len(msg) <= _MAX_ERR:
        return msg
    return msg[: _MAX_ERR - 3] + "..."


async def upsert_pending(
    conn: asyncpg.Connection,
    *,
    image_id: UUID,
    user_id: UUID,
    image_url: str,
) -> None:
    await conn.execute(
        """
        INSERT INTO user_image_tags (
          image_id, user_id, image_url, tags, tags_detail, status, error_message, updated_at
        )
        VALUES ($1, $2, $3, '[]'::jsonb, '[]'::jsonb, $4, NULL, now())
        ON CONFLICT (image_id) DO UPDATE SET
          user_id = EXCLUDED.user_id,
          image_url = EXCLUDED.image_url,
          tags = '[]'::jsonb,
          tags_detail = '[]'::jsonb,
          status = EXCLUDED.status,
          error_message = NULL,
          updated_at = now()
        """,
        image_id,
        user_id,
        image_url,
        STATUS_PENDING,
    )


async def upsert_completed(
    conn: asyncpg.Connection,
    *,
    image_id: UUID,
    user_id: UUID,
    image_url: str,
    tags: list[str],
    tags_detail: list[str] | None = None,
) -> None:
    tags_json = json.dumps(tags, ensure_ascii=False)
    detail_json = json.dumps(tags_detail or [], ensure_ascii=False)
    await conn.execute(
        """
        INSERT INTO user_image_tags (
          image_id, user_id, image_url, tags, tags_detail, status, error_message, updated_at
        )
        VALUES ($1, $2, $3, $4::jsonb, $5::jsonb, $6, NULL, now())
        ON CONFLICT (image_id) DO UPDATE SET
          user_id = EXCLUDED.user_id,
          image_url = EXCLUDED.image_url,
          tags = EXCLUDED.tags,
          tags_detail = EXCLUDED.tags_detail,
          status = EXCLUDED.status,
          error_message = NULL,
          updated_at = now()
        """,
        image_id,
        user_id,
        image_url,
        tags_json,
        detail_json,
        STATUS_COMPLETED,
    )


async def upsert_failed(
    conn: asyncpg.Connection,
    *,
    image_id: UUID,
    user_id: UUID,
    image_url: str,
    error_message: str,
) -> None:
    await conn.execute(
        """
        INSERT INTO user_image_tags (
          image_id, user_id, image_url, tags, tags_detail, status, error_message, updated_at
        )
        VALUES ($1, $2, $3, '[]'::jsonb, '[]'::jsonb, $4, $5, now())
        ON CONFLICT (image_id) DO UPDATE SET
          user_id = EXCLUDED.user_id,
          image_url = EXCLUDED.image_url,
          tags = '[]'::jsonb,
          tags_detail = '[]'::jsonb,
          status = EXCLUDED.status,
          error_message = EXCLUDED.error_message,
          updated_at = now()
        """,
        image_id,
        user_id,
        image_url,
        STATUS_FAILED,
        _truncate(error_message),
    )


async def delete_by_image_id(conn: asyncpg.Connection, image_id: UUID) -> None:
    await conn.execute("DELETE FROM user_image_tags WHERE image_id = $1", image_id)
