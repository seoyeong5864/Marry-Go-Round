// 채팅 메시지 목록 커서 기반 페이징 응답 DTO
package com.marrygoround.backend.api.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ChatMessageListResponseDto {
    private List<ChatMessageResponseDto> messages;
    private String nextCursor;
    private boolean hasNext;
}
