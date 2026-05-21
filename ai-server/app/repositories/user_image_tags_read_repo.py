# user_image_tags에서 COMPLETED 태그만 조회해 사용자별 태그 집합을 만든다
from __future__ import annotations

import json
from uuid import UUID

import asyncpg

from app.domain.tag_taxonomy import normalize_parent_tag, sanitize_detail_tag


def _parse_tags_json(raw: object) -> set[str]:
    if raw is None:
        return set()
    if isinstance(raw, list):
        return _normalize_tag_set(raw)
    if isinstance(raw, (bytes, bytearray)):
        raw = raw.decode("utf-8")
    if isinstance(raw, str):
        try:
            parsed = json.loads(raw)
        except json.JSONDecodeError:
            return set()
        if isinstance(parsed, list):
            return _normalize_tag_set(parsed)
        return set()
    return set()


def _normalize_tag_set(items: list[object]) -> set[str]:
    out: set[str] = set()
    for x in items:
        if not isinstance(x, str):
            continue
        parent = normalize_parent_tag(x.strip())
        if parent:
            out.add(parent)
    return out


def _normalize_detail_tags(items: list[object]) -> list[str]:
    out: list[str] = []
    seen: set[str] = set()
    for x in items:
        if not isinstance(x, str):
            continue
        detail = sanitize_detail_tag(x)
        if not detail or detail in seen:
            continue
        out.append(detail)
        seen.add(detail)
    return out


def _parse_detail_json(raw: object) -> list[str]:
    if raw is None:
        return []
    if isinstance(raw, list):
        return _normalize_detail_tags(raw)
    if isinstance(raw, (bytes, bytearray)):
        raw = raw.decode("utf-8")
    if isinstance(raw, str):
        try:
            parsed = json.loads(raw)
        except json.JSONDecodeError:
            return []
        if isinstance(parsed, list):
            return _normalize_detail_tags(parsed)
        return []
    return []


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


async def fetch_completed_tag_payloads(
    conn: asyncpg.Connection,
    user_ids: list[UUID],
) -> tuple[dict[UUID, set[str]], dict[UUID, list[str]]]:
    """user_image_tags COMPLETED에서 (상위 tags, 하위 tags_detail) 동시 조회."""
    if not user_ids:
        return {}, {}
    rows = await conn.fetch(
        """
        SELECT user_id,
               coalesce(tags::text, '[]') AS tags_json,
               coalesce(tags_detail::text, '[]') AS tags_detail_json
        FROM user_image_tags
        WHERE status = 'COMPLETED' AND user_id = ANY($1::uuid[])
        """,
        user_ids,
    )
    tags_out: dict[UUID, set[str]] = {}
    detail_out: dict[UUID, list[str]] = {}
    for r in rows:
        uid_raw = r["user_id"]
        uid = uid_raw if isinstance(uid_raw, UUID) else UUID(str(uid_raw))
        tags = _parse_tags_json(r["tags_json"])
        if tags:
            tags_out.setdefault(uid, set()).update(tags)
        detail = _parse_detail_json(r["tags_detail_json"])
        if detail:
            detail_out[uid] = detail
    return tags_out, detail_out
