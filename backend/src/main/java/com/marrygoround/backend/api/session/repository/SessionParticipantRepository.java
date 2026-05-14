package com.marrygoround.backend.api.session.repository;

import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SessionParticipantRepository extends JpaRepository<SessionParticipant, UUID> {

    // 중복 신청 체크
    boolean existsByUserIdAndStatusIn(UUID userId, List<SessionParticipantStatus> statuses);

    List<SessionParticipant> findByUserIdAndStatusIn(UUID userId, List<SessionParticipantStatus> statuses);

    // 배치 처리 대상 조회
    List<SessionParticipant> findByPoolAndScheduledDateAndStatus(
            Pool pool, LocalDate scheduledDate, SessionParticipantStatus status);

    // 특정 세션에 배정된 참가자 전체 조회
    List<SessionParticipant> findBySessionId(UUID sessionId);

    // 현재 라운드 조회 시 참가자 정보 조회
    Optional<SessionParticipant> findBySessionIdAndUserId(UUID sessionId, UUID userId);

    // 세션 미배정 신청자 조회 (AI 매처 대기 중)
    List<SessionParticipant> findByStatusAndSessionIdIsNull(SessionParticipantStatus status);

    // 내 소개팅 신청 현황 조회 - 가장 최근 신청 1건
    Optional<SessionParticipant> findTopByUserIdOrderByAppliedAtDesc(UUID userId);
}
