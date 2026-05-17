// 채팅방 목록 조회 응답 DTO
package com.marrygoround.backend.api.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class ChatRoomResponseDto {
    private UUID chatRoomId;
    private UUID opponentUserId;
    private String opponentName;
    private String opponentImage;
    private String lastMessage;
    private LocalDateTime lastMessageAt;
    private LocalDateTime lastActivityAt;
    private long unreadCount;
}
