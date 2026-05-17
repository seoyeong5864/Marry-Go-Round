// 채팅 메시지 전송 요청 DTO
package com.marrygoround.backend.api.chat.dto.request;

import lombok.Getter;

import java.util.UUID;

@Getter
public class ChatMessageRequestDto {
    private UUID chatRoomId;
    private String content;
}
