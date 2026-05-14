# user_image_tags에서 COMPLETED 태그만 조회해 사용자별 태그 집합을 만든다
from __future__ import annotations

import json
from uuid import UUID

import asyncpg


def _parse_tags_json(raw: object) -> set[str]:
    if raw is None:
        return set()
    if isinstance(raw, list):
        return {str(x).strip() for x in raw if isinstance(x, str) and str(x).strip()}
    if isinstance(raw, (bytes, bytearray)):
        raw = raw.decode("utf-8")
    if isinstance(raw, str):
        try:
            parsed = json.loads(raw)
        except json.JSONDecodeError:
            return set()
        if isinstance(parsed, list):
            return {str(x).strip() for x in parsed if isinstance(x, str) and str(x).strip()}
        return set()
    return set()


async def fetch_completed_tag_sets(
    conn: asyncpg.Connection,
    user_ids: list[UUID],
) -> dict[UUID, set[str]]:
    if not user_ids:
        return {}
    rows = await conn.fetch(
        """
        SELECT user_id, coalesce(tags::text, '[]') AS tags_json
        FROM user_image_tags
        WHERE status = 'COMPLETED' AND user_id = ANY($1::uuid[])
        """,
        user_ids,
    )
    out: dict[UUID, set[str]] = {}
    for r in rows:
        uid_raw = r["user_id"]
        uid = uid_raw if isinstance(uid_raw, UUID) else UUID(str(uid_raw))
        parsed = _parse_tags_json(r["tags_json"])
        if not parsed:
            continue
        out.setdefault(uid, set()).update(parsed)
    return out
