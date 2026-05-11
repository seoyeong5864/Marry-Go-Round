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
}
