// 채팅 메시지 송수신 서비스 인터페이스
package com.marrygoround.backend.api.chat.service;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageListResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatReadResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatRoomListResponseDto;
import java.util.UUID;

public interface ChatService {
    ChatMessageResponseDto sendMessage(UUID senderId, ChatMessageRequestDto request);
    ChatReadResponseDto readMessages(UUID userId, UUID chatRoomId);
    ChatMessageListResponseDto getMessages(UUID userId, UUID chatRoomId, String cursor, int size);
    ChatRoomListResponseDto getChatRooms(UUID userId, String cursor, int size);
    void createMatchedRooms(UUID sessionId);
}
