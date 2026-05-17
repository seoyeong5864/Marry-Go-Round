// 채팅방 JPA 레포지토리
package com.marrygoround.backend.api.chat.repository;

import com.marrygoround.backend.api.chat.entity.ChatRoom;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, UUID> {

    @Query("SELECT r FROM ChatRoom r WHERE (r.userAId = :userId OR r.userBId = :userId) ORDER BY r.lastActivityAt DESC")
    List<ChatRoom> findAllByUserId(@Param("userId") UUID userId, Pageable pageable);

    @Query("SELECT r FROM ChatRoom r WHERE (r.userAId = :userId OR r.userBId = :userId) AND (r.lastActivityAt < :cursor OR (r.lastActivityAt = :cursor AND r.id < :cursorId)) ORDER BY r.lastActivityAt DESC")
    List<ChatRoom> findAllByUserIdWithCursor(@Param("userId") UUID userId, @Param("cursor") LocalDateTime cursor, @Param("cursorId") UUID cursorId, Pageable pageable);
}
