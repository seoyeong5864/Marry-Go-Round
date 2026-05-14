# user_image_tags에서 COMPLETED 태그만 조회해 사용자별 태그 집합을 만든다
from __future__ import annotations

from uuid import UUID

import asyncpg


async def fetch_completed_tag_sets(
    conn: asyncpg.Connection,
    user_ids: list[UUID],
) -> dict[UUID, set[str]]:
    if not user_ids:
        return {}
    rows = await conn.fetch(
        """
        SELECT user_id, tags
        FROM user_image_tags
        WHERE status = 'COMPLETED' AND user_id = ANY($1::uuid[])
        """,
        user_ids,
    )
    out: dict[UUID, set[str]] = {}
    for r in rows:
        uid: UUID = r["user_id"]
        raw = r["tags"]
        bucket = out.setdefault(uid, set())
        if isinstance(raw, list):
            for x in raw:
                if isinstance(x, str) and x.strip():
                    bucket.add(x.strip())
    return out
