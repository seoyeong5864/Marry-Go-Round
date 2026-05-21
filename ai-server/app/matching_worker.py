# RabbitMQ 매칭 라운드 워커 (matching.round.requested 소비)
from __future__ import annotations

import asyncio
import json
import logging
import sys
import time
from datetime import datetime
from uuid import UUID
from zoneinfo import ZoneInfo

import asyncpg
from aio_pika import DeliveryMode, ExchangeType, Message, connect_robust
from aio_pika.abc import AbstractExchange, AbstractIncomingMessage
from pydantic import ValidationError

from app.core.config import get_settings
from app.core.db import create_pool, ensure_schema
from app.core.rabbitmq_client import (
    EXCHANGE_EVENTS,
    RK_MATCHING_COMPLETED,
    RK_MATCHING_FAILED,
    build_amqp_url,
    declare_matching_topology,
)
from app.repositories.matching_idempotency_repo import (
    fetch_completed_payload,
    insert_completed_payload,
)
from app.core.vlm_client import OllamaClient
from app.repositories.user_image_tags_read_repo import fetch_completed_tag_payloads
from app.schemas.matching_events import (
    EVENT_MATCHING_ROUND_COMPLETED,
    EVENT_MATCHING_ROUND_FAILED,
    MatchingRoundRequested,
)
from app.services.matching_service import build_groups_greedy

logger = logging.getLogger(__name__)
_KST = ZoneInfo("Asia/Seoul")
_EMBED_PREFIX = "passage: "


def _detail_text(detail: list[str]) -> str | None:
    cleaned = [d.strip() for d in detail if isinstance(d, str) and d.strip()]
    if not cleaned:
        return None
    return _EMBED_PREFIX + " ".join(cleaned)


def _build_embedding_inputs(
    uids: list[UUID],
    detail_map: dict[UUID, list[str]],
) -> tuple[list[UUID], list[str]]:
    ids: list[UUID] = []
    inputs: list[str] = []
    for uid in uids:
        text = _detail_text(detail_map.get(uid, []))
        if not text:
            continue
        ids.append(uid)
        inputs.append(text)
    return ids, inputs


def _configure_logging() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s %(message)s",
        stream=sys.stdout,
    )


def _partition_eligible(
    req: MatchingRoundRequested, tag_map: dict[UUID, set[str]]
) -> tuple[list[UUID], list[UUID], list[UUID]]:
    unmatched: list[UUID] = []
    males: list[UUID] = []
    females: list[UUID] = []
    for a in req.applicants:
        tags = tag_map.get(a.user_id)
        if not tags:
            unmatched.append(a.user_id)
            continue
        if a.sex == "MALE":
            males.append(a.user_id)
        else:
            females.append(a.user_id)
    return males, females, unmatched


async def _publish_json(
    exchange: AbstractExchange,
    routing_key: str,
    payload: dict,
) -> None:
    body = json.dumps(payload, default=str, ensure_ascii=False).encode("utf-8")
    await exchange.publish(
        Message(
            body=body,
            delivery_mode=DeliveryMode.PERSISTENT,
            content_type="application/json",
            content_encoding="utf-8",
        ),
        routing_key=routing_key,
    )


async def _publish_failed(
    exchange: AbstractExchange,
    *,
    session_participants_id: UUID,
    application_slot: str,
    error_code: str,
    message: str,
) -> None:
    await _publish_json(
        exchange,
        RK_MATCHING_FAILED,
        {
            "event": EVENT_MATCHING_ROUND_FAILED,
            "occurred_at": datetime.now(_KST).isoformat(),
            "session_participants_id": session_participants_id,
            "application_slot": application_slot,
            "error_code": error_code,
            "message": message,
        },
    )


async def handle_matching_message(
    pool: asyncpg.Pool,
    exchange: AbstractExchange,
    body: str,
) -> None:
    try:
        req = MatchingRoundRequested.model_validate_json(body)
    except ValidationError as e:
        logger.warning("invalid MATCHING_ROUND_REQUESTED ack only err=%s", e)
        return

    logger.info(
        "MATCHING_ROUND_REQUESTED received session_participants_id=%s applicants=%d application_slot=%s",
        req.session_participants_id,
        len(req.applicants),
        req.application_slot,
    )

    uids = [a.user_id for a in req.applicants]
    if len(uids) != len(set(uids)):
        await _publish_failed(
            exchange,
            session_participants_id=req.session_participants_id,
            application_slot=str(req.application_slot),
            error_code="DUPLICATE_APPLICANT",
            message="duplicate user_id in applicants",
        )
        return

    started = time.perf_counter()
    lock_label = f"mr:{req.session_participants_id}"

    async with pool.acquire() as conn:
        async with conn.transaction():
            await conn.execute(
                "SELECT pg_advisory_xact_lock((hashtext($1::text))::bigint)",
                lock_label,
            )
            existing = await fetch_completed_payload(conn, req.session_participants_id)
            if existing is not None:
                await _publish_json(exchange, RK_MATCHING_COMPLETED, existing)
                logger.info(
                    "MATCHING_ROUND_COMPLETED idempotent_replay session_participants_id=%s",
                    req.session_participants_id,
                )
                return

            tag_map, detail_map = await fetch_completed_tag_payloads(conn, uids)

            males, females, unmatched = _partition_eligible(req, tag_map)
            # 의미 유사도(임베딩). detail이 비어있으면 해당 사용자는 0으로 처리된다.
            settings = get_settings()
            embed_client = OllamaClient(
                base_url=settings.ollama_base_url,
                model=settings.ollama_embed_model,
                timeout_sec=settings.ollama_timeout_sec,
            )
            embed_map: dict[UUID, list[float]] = {}
            embed_uids, embed_inputs = _build_embedding_inputs(uids, detail_map)
            if settings.ollama_enable_embeddings and embed_inputs:
                try:
                    vectors = await embed_client.embed(embed_inputs)
                    if len(vectors) == len(embed_uids):
                        embed_map = {uid: vec for uid, vec in zip(embed_uids, vectors, strict=False) if vec}
                    else:
                        logger.warning(
                            "embedding size mismatch expected=%d got=%d; disable embed for this round",
                            len(embed_uids),
                            len(vectors),
                        )
                        embed_map = {}
                except Exception as e:
                    logger.warning("embedding disabled due to error err=%s", e)
                    embed_map = {}
            elif not settings.ollama_enable_embeddings and embed_inputs:
                logger.info("embedding disabled by config; skip embed for this round")

            groups_tuples, leftovers = build_groups_greedy(males, females, tag_map, embed=embed_map or None)
            unmatched = unmatched + leftovers

            groups_payload = []
            for idx, (user_ids, dbg) in enumerate(groups_tuples):
                groups_payload.append(
                    {
                        "group_index": idx,
                        "user_ids": [str(u) for u in user_ids],
                        "debug_tags": dbg,
                    }
                )

            elapsed_ms = int((time.perf_counter() - started) * 1000)
            completed_dict = {
                "event": EVENT_MATCHING_ROUND_COMPLETED,
                "occurred_at": datetime.now(_KST).isoformat(),
                "session_participants_id": req.session_participants_id,
                "application_slot": str(req.application_slot),
                "groups": groups_payload,
                "unmatched_user_ids": [str(u) for u in unmatched],
                "elapsed_ms": elapsed_ms,
            }
            await _publish_json(exchange, RK_MATCHING_COMPLETED, completed_dict)
            await insert_completed_payload(
                conn,
                req.session_participants_id,
                str(req.application_slot),
                completed_dict,
            )

    logger.info(
        "MATCHING_ROUND_COMPLETED session_participants_id=%s groups=%d unmatched=%d elapsed_ms=%d",
        req.session_participants_id,
        len(completed_dict["groups"]),
        len(completed_dict["unmatched_user_ids"]),
        completed_dict["elapsed_ms"],
    )


async def dispatch_message(
    pool: asyncpg.Pool,
    exchange: AbstractExchange,
    message: AbstractIncomingMessage,
) -> None:
    body = message.body.decode("utf-8")
    await handle_matching_message(pool, exchange, body)


async def run_worker() -> None:
    _configure_logging()
    settings = get_settings()
    if not settings.rabbitmq_host.strip():
        logger.error("RABBITMQ_HOST is empty; matching worker exiting")
        sys.exit(1)
    pool = await create_pool(settings)
    if pool is None:
        logger.error("AI Postgres is not configured; matching worker exiting")
        sys.exit(1)
    await ensure_schema(pool)

    url = build_amqp_url(settings)
    connection = await connect_robust(url)
    channel = await connection.channel()
    await channel.set_qos(prefetch_count=1)
    queue = await declare_matching_topology(channel)
    exchange = await channel.declare_exchange(EXCHANGE_EVENTS, ExchangeType.TOPIC, durable=True)

    logger.info("matching worker consuming queue=%s", queue.name)

    async with queue.iterator() as queue_iter:
        async for message in queue_iter:
            try:
                await dispatch_message(pool, exchange, message)
                await message.ack()
            except Exception:
                logger.exception("matching worker error; reject (DLQ)")
                await message.reject(requeue=False)


def main() -> None:
    asyncio.run(run_worker())


if __name__ == "__main__":
    main()
