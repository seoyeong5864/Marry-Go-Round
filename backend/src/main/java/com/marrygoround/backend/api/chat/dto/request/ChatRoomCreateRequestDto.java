// 테스트용 채팅방 직접 생성 요청 DTO
package com.marrygoround.backend.api.chat.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Getter
@NoArgsConstructor
public class ChatRoomCreateRequestDto {

    private UUID sessionId;
    private UUID userAId;
    private UUID userBId;
}
