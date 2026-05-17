// 1:1 채팅방 엔티티
package com.marrygoround.backend.api.chat.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "chat_rooms")
@Getter
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class ChatRoom extends BaseEntity {

    @Column(name = "session_id", nullable = false)
    private UUID sessionId;

    @Column(name = "user_a_id", nullable = false)
    private UUID userAId;

    @Column(name = "user_b_id", nullable = false)
    private UUID userBId;

    @Column(name = "last_activity_at", nullable = false)
    private LocalDateTime lastActivityAt;

    public void updateLastActivityAt(LocalDateTime dateTime) {
        this.lastActivityAt = dateTime;
    }
}
