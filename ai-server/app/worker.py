# RabbitMQ 이미지 태그 워커 (image.tag.* 메시지 소비)
from __future__ import annotations

import asyncio
import json
import logging
import sys
from typing import Any

import asyncpg
from aio_pika import connect_robust
from aio_pika.abc import AbstractIncomingMessage
from pydantic import ValidationError

from app.core.config import Settings, get_settings
from app.core.db import create_pool, ensure_schema
from app.core.rabbitmq_client import (
    RK_DELETED,
    RK_REQUESTED,
    build_amqp_url,
    declare_image_tag_topology,
)
from app.repositories import image_tag_repo
from app.schemas.image_tag_events import ImageTagDeletedEvent, ImageTagRequestedEvent
from app.services.image_tag_pipeline import TransientTagError, run_tag_pipeline_with_db

logger = logging.getLogger(__name__)


def _configure_logging() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
        stream=sys.stdout,
    )


async def _handle_requested(
    pool: asyncpg.Pool,
    settings: Settings,
    body: str,
) -> None:
    try:
        ev = ImageTagRequestedEvent.model_validate_json(body)
    except ValidationError as e:
        logger.warning("invalid IMAGE_TAG_REQUESTED ack only err=%s", e)
        return
    async with pool.acquire() as conn:
        result = await run_tag_pipeline_with_db(
            conn,
            settings,
            image_id=ev.image_id,
            user_id=ev.user_id,
            image_url=ev.image_url,
            for_worker=True,
        )
    if result is not None:
        logger.info(
            "IMAGE_TAG_REQUESTED done request_id=%s image_id=%s user_id=%s",
            ev.request_id,
            ev.image_id,
            ev.user_id,
        )
    else:
        logger.info(
            "IMAGE_TAG_REQUESTED failed(data) request_id=%s image_id=%s",
            ev.request_id,
            ev.image_id,
        )


async def _handle_deleted(pool: asyncpg.Pool, body: str) -> None:
    try:
        ev = ImageTagDeletedEvent.model_validate_json(body)
    except ValidationError as e:
        logger.warning("invalid IMAGE_TAG_DELETED ack only err=%s", e)
        return
    async with pool.acquire() as conn:
        await image_tag_repo.delete_by_image_id(conn, ev.image_id)
    logger.info("IMAGE_TAG_DELETED done request_id=%s image_id=%s", ev.request_id, ev.image_id)


async def dispatch_message(pool: asyncpg.Pool, settings: Settings, message: AbstractIncomingMessage) -> None:
    rk = message.routing_key or ""
    body = message.body.decode("utf-8")
    if rk == RK_REQUESTED:
        await _handle_requested(pool, settings, body)
        return
    if rk == RK_DELETED:
        await _handle_deleted(pool, body)
        return
    logger.warning("unknown routing_key=%s", rk)


async def run_worker() -> None:
    _configure_logging()
    settings = get_settings()
    if not settings.rabbitmq_host.strip():
        logger.error("RABBITMQ_HOST is empty; worker exiting")
        sys.exit(1)
    pool = await create_pool(settings)
    if pool is None:
        logger.error("AI Postgres is not configured; worker exiting")
        sys.exit(1)
    await ensure_schema(pool)

    url = build_amqp_url(settings)
    connection = await connect_robust(url)
    channel = await connection.channel()
    await channel.set_qos(prefetch_count=1)
    queue = await declare_image_tag_topology(channel)

    logger.info("image-tag worker consuming queue=%s", queue.name)

    async with queue.iterator() as queue_iter:
        async for message in queue_iter:
            try:
                await dispatch_message(pool, settings, message)
                await message.ack()
            except TransientTagError as e:
                logger.warning("transient -> reject (DLQ) err=%s", e)
                await message.reject(requeue=False)
            except Exception:
                logger.exception("worker fatal on message; reject (DLQ)")
                await message.reject(requeue=False)


def main() -> None:
    asyncio.run(run_worker())


if __name__ == "__main__":
    main()
