// 채팅 메시지 JPA 레포지토리
package com.marrygoround.backend.api.chat.repository;

import com.marrygoround.backend.api.chat.entity.ChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    List<ChatMessage> findByChatRoomIdOrderBySentAtAsc(UUID chatRoomId, Pageable pageable);

    long countByChatRoomIdAndSenderIdNotAndReadAtIsNull(UUID chatRoomId, UUID senderId);

    List<ChatMessage> findByChatRoomIdAndSenderIdNotAndReadAtIsNull(UUID chatRoomId, UUID senderId);

    Optional<ChatMessage> findTopByChatRoomIdOrderBySentAtDesc(UUID chatRoomId);

    @Query("SELECT m FROM ChatMessage m WHERE m.chatRoomId = :chatRoomId ORDER BY m.sentAt DESC")
    List<ChatMessage> findByChatRoomIdOrderBySentAtDesc(@Param("chatRoomId") UUID chatRoomId, Pageable pageable);

    @Query("SELECT m FROM ChatMessage m WHERE m.chatRoomId = :chatRoomId AND (m.sentAt < :cursor OR (m.sentAt = :cursor AND m.id < :cursorId)) ORDER BY m.sentAt DESC")
    List<ChatMessage> findByChatRoomIdWithCursor(@Param("chatRoomId") UUID chatRoomId, @Param("cursor") LocalDateTime cursor, @Param("cursorId") UUID cursorId, Pageable pageable);
}
