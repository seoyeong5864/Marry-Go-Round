// 이미지 태그 분석 요청·삭제 메시지를 RabbitMQ로 발행하는 Publisher
package com.marrygoround.backend.api.user.messaging;

import com.marrygoround.backend.global.config.RabbitMQConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.core.MessageDeliveryMode;
import org.springframework.amqp.core.MessageProperties;
import org.springframework.amqp.core.MessagePostProcessor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class UserImageAnalysisPublisher {

    private static final String EVENT_IMAGE_TAG_REQUESTED = "IMAGE_TAG_REQUESTED";
    private static final String EVENT_IMAGE_TAG_DELETED = "IMAGE_TAG_DELETED";
    private static final ZoneId KST = ZoneId.of("Asia/Seoul");

    private final RabbitTemplate rabbitTemplate;

    public void publishRequested(UUID userId, UUID imageId, String imageUrl, ImageTagSource source) {
        UUID requestId = UUID.randomUUID();
        ImageTagRequestedMessage message = ImageTagRequestedMessage.builder()
                .event(EVENT_IMAGE_TAG_REQUESTED)
                .occurredAt(OffsetDateTime.now(KST).toString())
                .requestId(requestId.toString())
                .userId(userId.toString())
                .imageId(imageId.toString())
                .imageUrl(imageUrl)
                .source(source.name())
                .build();

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.ROUTING_KEY_IMAGE_TAG_REQUESTED,
                message,
                messagePostProcessor(requestId)
        );
        log.info("[ImageTag] published requested requestId={} userId={} imageId={} source={}",
                requestId, userId, imageId, source);
    }

    public void publishDeleted(UUID userId, UUID imageId) {
        UUID requestId = UUID.randomUUID();
        ImageTagDeletedMessage message = ImageTagDeletedMessage.builder()
                .event(EVENT_IMAGE_TAG_DELETED)
                .occurredAt(OffsetDateTime.now(KST).toString())
                .requestId(requestId.toString())
                .userId(userId.toString())
                .imageId(imageId.toString())
                .build();

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EXCHANGE,
                RabbitMQConfig.ROUTING_KEY_IMAGE_TAG_DELETED,
                message,
                messagePostProcessor(requestId)
        );
        log.info("[ImageTag] published deleted requestId={} userId={} imageId={}",
                requestId, userId, imageId);
    }

    private MessagePostProcessor messagePostProcessor(UUID requestId) {
        return message -> {
            MessageProperties properties = message.getMessageProperties();
            properties.setDeliveryMode(MessageDeliveryMode.PERSISTENT);
            properties.setContentType(MessageProperties.CONTENT_TYPE_JSON);
            properties.setContentEncoding(StandardCharsets.UTF_8.name());
            properties.setMessageId(requestId.toString());
            return message;
        };
    }
}
