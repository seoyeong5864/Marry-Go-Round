// AI 서버로 이미지 태그 분석을 요청하는 RabbitMQ 메시지 페이로드
package com.marrygoround.backend.api.user.messaging;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ImageTagRequestedMessage {

    @JsonProperty("event")
    private String event;

    @JsonProperty("occurred_at")
    private String occurredAt;

    @JsonProperty("request_id")
    private String requestId;

    @JsonProperty("user_id")
    private String userId;

    @JsonProperty("image_id")
    private String imageId;

    @JsonProperty("image_url")
    private String imageUrl;

    @JsonProperty("source")
    private String source;
}
