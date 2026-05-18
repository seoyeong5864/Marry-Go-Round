// 채팅방 목록 커서 기반 페이징 응답 DTO
package com.marrygoround.backend.api.chat.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class ChatRoomListResponseDto {
    private List<ChatRoomResponseDto> chatRooms;
    private String nextCursor;
    private boolean hasNext;
}
