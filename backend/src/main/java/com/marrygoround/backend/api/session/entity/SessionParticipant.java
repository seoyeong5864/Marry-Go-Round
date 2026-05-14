package com.marrygoround.backend.api.session.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

// 소개팅 신청자 테이블: 사용자가 신청하기 버튼을 누르면 즉시 저장
// AI 배치 후 sessions 테이블에 세션이 생성되면 session_id가 부여되고 status가 MATCHED로 변경
// 매칭 실패 시 session_id는 null을 유지하고 status가 UNMATCHED로 변경
@Entity
@Table(name = "session_participants")
@Getter
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SessionParticipant extends BaseEntity {

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    // AI 배치 후 생성된 세션 ID (신청 직후에는 null, 매칭 완료 후 부여)
    @Column(name = "session_id")
    private UUID sessionId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SessionParticipantStatus status;

    @Column(name = "applied_at", nullable = false)
    private LocalDateTime appliedAt;

    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Pool pool;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDate scheduledDate;

    // 취소 가능 마감일시: AI 배치 처리 전날 23:59:00
    // WEEKEND(토) → 목요일 23:59 / WEEKDAY(수) → 월요일 23:59
    @Column(name = "deadline", nullable = false)
    private LocalDateTime deadline;

    // 배치 후 session_id 부여 및 MATCHED 상태로 변경
    public void assignSession(UUID sessionId) {
        this.sessionId = sessionId;
        this.status = SessionParticipantStatus.MATCHED;
    }

    // AI 배치 결과 매칭 실패 시 호출
    public void markUnmatched() {
        this.status = SessionParticipantStatus.UNMATCHED;
    }

    public void markAttended() {
        this.status = SessionParticipantStatus.ATTENDED;
    }

    // 사용자가 취소할 때 호출
    public void cancel() {
        this.status = SessionParticipantStatus.CANCELLED;
        this.cancelledAt = LocalDateTime.now();
    }
}
