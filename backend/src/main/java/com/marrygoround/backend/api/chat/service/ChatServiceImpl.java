// 채팅 메시지 송수신 서비스 구현체
package com.marrygoround.backend.api.chat.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marrygoround.backend.api.chat.dto.request.ChatMessageRequestDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageListResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatMessageResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatReadResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatRoomListResponseDto;
import com.marrygoround.backend.api.chat.dto.response.ChatRoomResponseDto;
import com.marrygoround.backend.api.chat.entity.ChatMessage;
import com.marrygoround.backend.api.chat.entity.ChatRoom;
import com.marrygoround.backend.api.chat.repository.ChatMessageRepository;
import com.marrygoround.backend.api.chat.repository.ChatRoomRepository;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserImageRepository;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.vote.entity.Vote;
import com.marrygoround.backend.api.vote.repository.VoteRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final UserImageRepository userImageRepository;
    private final VoteRepository voteRepository;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional(readOnly = true)
    public ChatRoomListResponseDto getChatRooms(UUID userId, String cursor, int size) {
        List<ChatRoom> chatRooms;

        if (cursor == null || cursor.isBlank()) {
            chatRooms = chatRoomRepository.findAllByUserId(userId, PageRequest.of(0, size + 1));
        } else {
            try {
                String decoded = new String(Base64.getDecoder().decode(cursor));
                Map<?, ?> cursorMap = objectMapper.readValue(decoded, Map.class);
                LocalDateTime cursorTime = LocalDateTime.parse((String) cursorMap.get("lastActivityAt"));
                UUID cursorId = UUID.fromString((String) cursorMap.get("chatRoomId"));
                chatRooms = chatRoomRepository.findAllByUserIdWithCursor(userId, cursorTime, cursorId, PageRequest.of(0, size + 1));
            } catch (Exception e) {
                throw new GlobalException(ResultCode.INVALID_INPUT);
            }
        }

        boolean hasNext = chatRooms.size() > size;
        List<ChatRoom> pageRooms = hasNext ? chatRooms.subList(0, size) : chatRooms;

        List<ChatRoomResponseDto> result = pageRooms.stream().map(room -> {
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

        String nextCursor = null;
        if (hasNext) {
            ChatRoomResponseDto last = result.get(result.size() - 1);
            try {
                String json = objectMapper.writeValueAsString(Map.of(
                        "lastActivityAt", last.getLastActivityAt().toString(),
                        "chatRoomId", last.getChatRoomId().toString()
                ));
                nextCursor = Base64.getEncoder().encodeToString(json.getBytes());
            } catch (Exception e) {
                throw new GlobalException(ResultCode.INVALID_INPUT);
            }
        }

        return ChatRoomListResponseDto.builder()
                .chatRooms(result)
                .nextCursor(nextCursor)
                .hasNext(hasNext)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public ChatMessageListResponseDto getMessages(UUID userId, UUID chatRoomId, String cursor, int size) {
        chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new GlobalException(ResultCode.CHAT_ROOM_NOT_FOUND));

        List<ChatMessage> messages;

        if (cursor == null || cursor.isBlank()) {
            messages = chatMessageRepository.findByChatRoomIdOrderBySentAtDesc(chatRoomId, PageRequest.of(0, size + 1));
        } else {
            try {
                String decoded = new String(Base64.getDecoder().decode(cursor));
                Map<?, ?> cursorMap = objectMapper.readValue(decoded, Map.class);
                LocalDateTime cursorTime = LocalDateTime.parse((String) cursorMap.get("sentAt"));
                UUID cursorId = UUID.fromString((String) cursorMap.get("messageId"));
                messages = chatMessageRepository.findByChatRoomIdWithCursor(chatRoomId, cursorTime, cursorId, PageRequest.of(0, size + 1));
            } catch (Exception e) {
                throw new GlobalException(ResultCode.INVALID_INPUT);
            }
        }

        boolean hasNext = messages.size() > size;
        List<ChatMessage> pageMessages = hasNext ? messages.subList(0, size) : messages;

        List<ChatMessageResponseDto> result = pageMessages.stream().map(msg -> ChatMessageResponseDto.builder()
                .messageId(msg.getId())
                .chatRoomId(msg.getChatRoomId())
                .senderId(msg.getSenderId())
                .content(msg.getContent())
                .sentAt(msg.getSentAt())
                .readAt(msg.getReadAt())
                .build()).toList();

        String nextCursor = null;
        if (hasNext) {
            ChatMessageResponseDto last = result.get(result.size() - 1);
            try {
                String json = objectMapper.writeValueAsString(Map.of(
                        "sentAt", last.getSentAt().toString(),
                        "messageId", last.getMessageId().toString()
                ));
                nextCursor = Base64.getEncoder().encodeToString(json.getBytes());
            } catch (Exception e) {
                throw new GlobalException(ResultCode.INVALID_INPUT);
            }
        }

        return ChatMessageListResponseDto.builder()
                .messages(result)
                .nextCursor(nextCursor)
                .hasNext(hasNext)
                .build();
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

    @Override
    @Transactional
    public void createMatchedRooms(UUID sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        // 상호 투표한 쌍 조회 (fromUserId < toUserId 조건으로 중복 쌍 제거)
        List<Vote> mutualVotes = voteRepository.findMutualVotesBySessionId(sessionId);

        LocalDateTime now = LocalDateTime.now();

        for (Vote vote : mutualVotes) {
            UUID userAId = vote.getFromUserId();
            UUID userBId = vote.getToUserId();

            // 이미 채팅방이 존재하면 중복 생성 방지
            if (chatRoomRepository.existsBySessionIdAndUserAIdAndUserBId(sessionId, userAId, userBId)) {
                continue;
            }

            chatRoomRepository.save(ChatRoom.builder()
                    .sessionId(sessionId)
                    .userAId(userAId)
                    .userBId(userBId)
                    .lastActivityAt(now)
                    .build());
        }

        // 매칭 쌍이 없어도 처리 완료로 표시해야 스케줄러가 계속 재조회하지 않음
        session.markChatRoomsCreated();
    }
}
