# RabbitMQ ai.events 토폴로지 선언 (이미지 태그 큐·DLX·DLQ)
from __future__ import annotations

import logging
from urllib.parse import quote, quote_plus

from aio_pika import ExchangeType
from aio_pika.abc import AbstractChannel, AbstractQueue

from app.core.config import Settings

logger = logging.getLogger(__name__)

EXCHANGE_EVENTS = "ai.events"
EXCHANGE_DLX = "ai.dlx"
QUEUE_IMAGE_TAG = "ai.image-tag.q"
QUEUE_IMAGE_TAG_DLQ = "ai.image-tag.dlq"
ROUTING_DLQ = "image.tag.failed"
RK_REQUESTED = "image.tag.requested"
RK_DELETED = "image.tag.deleted"


def build_amqp_url(settings: Settings) -> str:
    user = quote_plus(settings.rabbitmq_user)
    password = quote_plus(settings.rabbitmq_password)
    host = settings.rabbitmq_host.strip()
    vhost = quote(settings.rabbitmq_vhost, safe="")
    return f"amqp://{user}:{password}@{host}:{settings.rabbitmq_port}/{vhost}"


async def declare_image_tag_topology(channel: AbstractChannel) -> AbstractQueue:
    dlx = await channel.declare_exchange(EXCHANGE_DLX, ExchangeType.TOPIC, durable=True)
    dlq = await channel.declare_queue(QUEUE_IMAGE_TAG_DLQ, durable=True)
    await dlq.bind(dlx, routing_key=ROUTING_DLQ)

    events = await channel.declare_exchange(EXCHANGE_EVENTS, ExchangeType.TOPIC, durable=True)
    main_q = await channel.declare_queue(
        QUEUE_IMAGE_TAG,
        durable=True,
        arguments={
            "x-dead-letter-exchange": EXCHANGE_DLX,
            "x-dead-letter-routing-key": ROUTING_DLQ,
        },
    )
    await main_q.bind(events, routing_key=RK_REQUESTED)
    await main_q.bind(events, routing_key=RK_DELETED)
    logger.info(
        "RabbitMQ topology ready exchange=%s queue=%s dlq=%s",
        EXCHANGE_EVENTS,
        QUEUE_IMAGE_TAG,
        QUEUE_IMAGE_TAG_DLQ,
    )
    return main_q


QUEUE_MATCHING = "ai.matching.q"
QUEUE_MATCHING_DLQ = "ai.matching.dlq"
QUEUE_BACKEND_MATCHING_RESULT = "backend.matching.result.q"
# 결과 큐는 Spring RabbitMQConfig가 생성(DLX 포함). 워커는 passive로 존재만 확인 후 bind.
ROUTING_MATCHING_DLQ = "matching.failed"
RK_MATCHING_REQUESTED = "matching.round.requested"
RK_MATCHING_COMPLETED = "matching.round.completed"
RK_MATCHING_FAILED = "matching.round.failed"


async def declare_matching_topology(channel: AbstractChannel) -> AbstractQueue:
    dlx = await channel.declare_exchange(EXCHANGE_DLX, ExchangeType.TOPIC, durable=True)
    mq_dlq = await channel.declare_queue(QUEUE_MATCHING_DLQ, durable=True)
    await mq_dlq.bind(dlx, routing_key=ROUTING_MATCHING_DLQ)

    events = await channel.declare_exchange(EXCHANGE_EVENTS, ExchangeType.TOPIC, durable=True)
    mq = await channel.declare_queue(
        QUEUE_MATCHING,
        durable=True,
        arguments={
            "x-dead-letter-exchange": EXCHANGE_DLX,
            "x-dead-letter-routing-key": ROUTING_MATCHING_DLQ,
        },
    )
    await mq.bind(events, routing_key=RK_MATCHING_REQUESTED)

    result_q = await channel.declare_queue(QUEUE_BACKEND_MATCHING_RESULT, passive=True)
    await result_q.bind(events, routing_key=RK_MATCHING_COMPLETED)
    await result_q.bind(events, routing_key=RK_MATCHING_FAILED)
    logger.info(
        "RabbitMQ matching topology queue=%s dlq=%s result_q=%s",
        QUEUE_MATCHING,
        QUEUE_MATCHING_DLQ,
        QUEUE_BACKEND_MATCHING_RESULT,
    )
    return mq
