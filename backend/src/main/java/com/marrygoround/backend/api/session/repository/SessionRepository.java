package com.marrygoround.backend.api.session.repository;

import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public interface SessionRepository extends JpaRepository<Session, UUID> {

    List<Session> findByStatusAndScheduledAtLessThanEqual(SessionStatus status, LocalDateTime scheduledAt);

    List<Session> findByStatus(SessionStatus status);

    // 투표 마감이 지났고 아직 채팅방 생성이 안 된 END 세션 조회 (ChatRoomScheduler용)
    List<Session> findByStatusAndVoteClosedAtLessThanEqualAndChatRoomsCreatedFalse(SessionStatus status, LocalDateTime now);
}
