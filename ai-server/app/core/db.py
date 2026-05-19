# Postgres 연결 풀 생성 및 AI 전용 user_image_tags 테이블 스키마 보장
from __future__ import annotations

import logging
from urllib.parse import quote_plus

import asyncpg

from app.core.config import Settings

logger = logging.getLogger(__name__)

_CREATE_TABLE = """
CREATE TABLE IF NOT EXISTS user_image_tags (
  image_id      UUID PRIMARY KEY,
  user_id       UUID NOT NULL,
  image_url     VARCHAR(512) NOT NULL,
  tags          JSONB NOT NULL DEFAULT '[]'::jsonb,
  tags_detail   JSONB NOT NULL DEFAULT '[]'::jsonb,
  status        VARCHAR(20) NOT NULL,
  error_message TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
"""

_CREATE_INDEX = """
CREATE INDEX IF NOT EXISTS idx_user_image_tags_user_id ON user_image_tags (user_id);
"""

_CREATE_MATCHING_IDEMPOTENCY = """
CREATE TABLE IF NOT EXISTS matching_processed_rounds (
  session_participants_id UUID PRIMARY KEY,
  application_slot      TEXT NOT NULL,
  completed_payload     JSONB NOT NULL,
  processed_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
"""


def build_postgres_dsn(settings: Settings) -> str | None:
    host = settings.ai_postgres_host.strip()
    if not host:
        return None
    user = quote_plus(settings.ai_postgres_user)
    password = quote_plus(settings.ai_postgres_password)
    db = quote_plus(settings.ai_postgres_database)
    return (
        f"postgresql://{user}:{password}@{host}:{settings.ai_postgres_port}/{db}"
    )


async def create_pool(settings: Settings) -> asyncpg.Pool | None:
    dsn = build_postgres_dsn(settings)
    if not dsn:
        logger.info("AI Postgres disabled (AI_POSTGRES_HOST empty)")
        return None
    pool = await asyncpg.create_pool(dsn, min_size=1, max_size=10)
    logger.info("AI Postgres pool ready host=%s db=%s", settings.ai_postgres_host, settings.ai_postgres_database)
    return pool


_ALTER_TAGS_DETAIL = """
ALTER TABLE user_image_tags
  ADD COLUMN IF NOT EXISTS tags_detail JSONB NOT NULL DEFAULT '[]'::jsonb;
"""


async def ensure_schema(pool: asyncpg.Pool) -> None:
    async with pool.acquire() as conn:
        await conn.execute(_CREATE_TABLE)
        await conn.execute(_ALTER_TAGS_DETAIL)
        await conn.execute(_CREATE_INDEX)
        await conn.execute(_CREATE_MATCHING_IDEMPOTENCY)
