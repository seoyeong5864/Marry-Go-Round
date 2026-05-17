// 채팅 메시지 JPA 레포지토리
package com.marrygoround.backend.api.chat.repository;

import com.marrygoround.backend.api.chat.entity.ChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    List<ChatMessage> findByChatRoomIdOrderBySentAtAsc(UUID chatRoomId, Pageable pageable);

    long countByChatRoomIdAndSenderIdNotAndReadAtIsNull(UUID chatRoomId, UUID senderId);

    List<ChatMessage> findByChatRoomIdAndSenderIdNotAndReadAtIsNull(UUID chatRoomId, UUID senderId);

    Optional<ChatMessage> findTopByChatRoomIdOrderBySentAtDesc(UUID chatRoomId);
}
