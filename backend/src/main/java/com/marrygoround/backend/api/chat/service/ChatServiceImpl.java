// 채팅 메시지 송수신 서비스 구현체
package com.marrygoround.backend.api.chat.service;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.entity.ChatMessage;
import com.marrygoround.backend.api.chat.entity.ChatRoom;
import com.marrygoround.backend.api.chat.repository.ChatMessageRepository;
import com.marrygoround.backend.api.chat.repository.ChatRoomRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final ChatRoomRepository chatRoomRepository;

    @Override
    @Transactional
    public ChatMessageResponseDto sendMessage(UUID senderId, ChatMessageRequestDto request) {
        ChatRoom chatRoom = chatRoomRepository.findById(request.getChatRoomId())
                .orElseThrow(() -> new GlobalException(ResultCode.CHAT_ROOM_NOT_FOUND));

        ChatMessage message = ChatMessage.builder()
                .chatRoomId(chatRoom.getId())
                .senderId(senderId)
                .content(request.getContent())
                .build();

        ChatMessage saved = chatMessageRepository.save(message);
        chatRoom.updateLastActivityAt(LocalDateTime.now());

        return ChatMessageResponseDto.builder()
                .messageId(saved.getId())
                .chatRoomId(saved.getChatRoomId())
                .senderId(saved.getSenderId())
                .content(saved.getContent())
                .sentAt(saved.getSentAt())
                .build();
    }
}
