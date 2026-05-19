// 채팅 메시지 응답 DTO
package com.marrygoround.backend.api.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class ChatMessageResponseDto {
    private UUID messageId;
    private UUID chatRoomId;
    private UUID senderId;
    private String content;
    private LocalDateTime sentAt;
    private LocalDateTime readAt;
    private String clientMessageId;
}
