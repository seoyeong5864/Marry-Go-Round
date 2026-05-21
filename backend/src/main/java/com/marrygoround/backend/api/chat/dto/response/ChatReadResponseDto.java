// 채팅 읽음 처리 응답 DTO
package com.marrygoround.backend.api.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ChatReadResponseDto {
    private int readCount;
}
