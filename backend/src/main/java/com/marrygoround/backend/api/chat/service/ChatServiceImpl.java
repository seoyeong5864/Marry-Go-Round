// 채팅 메시지 송수신 서비스 구현체
package com.marrygoround.backend.api.chat.service;

import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatReadResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatRoomResponseDto;
import com.marrygoround.backend.api.chat.entity.ChatMessage;
import com.marrygoround.backend.api.chat.entity.ChatRoom;
import com.marrygoround.backend.api.chat.repository.ChatMessageRepository;
import com.marrygoround.backend.api.chat.repository.ChatRoomRepository;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserImageRepository;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final UserRepository userRepository;
    private final UserImageRepository userImageRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ChatRoomResponseDto> getChatRooms(UUID userId) {
        List<ChatRoom> chatRooms = chatRoomRepository.findAllByUserId(userId);

        return chatRooms.stream().map(room -> {
            UUID opponentId = room.getUserAId().equals(userId) ? room.getUserBId() : room.getUserAId();

            User opponent = userRepository.findById(opponentId)
                    .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

            String opponentImage = userImageRepository.findByUserIdAndIsRepresentativeTrue(opponentId)
                    .map(img -> img.getImageUrl())
                    .orElse(null);

            ChatMessage lastMsg = chatMessageRepository
                    .findTopByChatRoomIdOrderBySentAtDesc(room.getId())
                    .orElse(null);

            long unreadCount = chatMessageRepository
                    .countByChatRoomIdAndSenderIdNotAndReadAtIsNull(room.getId(), userId);

            return ChatRoomResponseDto.builder()
                    .chatRoomId(room.getId())
                    .opponentUserId(opponentId)
                    .opponentName(opponent.getName())
                    .opponentImage(opponentImage)
                    .lastMessage(lastMsg != null ? lastMsg.getContent() : null)
                    .lastMessageAt(lastMsg != null ? lastMsg.getSentAt() : null)
                    .lastActivityAt(room.getLastActivityAt())
                    .unreadCount(unreadCount)
                    .build();
        }).toList();
    }

    @Override
    @Transactional
    public ChatReadResponseDto readMessages(UUID userId, UUID chatRoomId) {
        chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new GlobalException(ResultCode.CHAT_ROOM_NOT_FOUND));

        List<ChatMessage> unreadMessages = chatMessageRepository
                .findByChatRoomIdAndSenderIdNotAndReadAtIsNull(chatRoomId, userId);

        LocalDateTime now = LocalDateTime.now();
        unreadMessages.forEach(message -> message.markAsRead(now));

        return ChatReadResponseDto.builder()
                .readCount(unreadMessages.size())
                .build();
    }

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
