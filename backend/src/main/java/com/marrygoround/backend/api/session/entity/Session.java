package com.marrygoround.backend.api.session.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "sessions")
@Getter
@SuperBuilder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Session extends BaseEntity {

    private static final long WAITING_ROOM_OPEN_MINUTES = 10L;

    @Column(name = "total_rounds", nullable = false)
    private int totalRounds;

    @Column(name = "round_duration_min", nullable = false)
    private int roundDurationMin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SessionStatus status;

    @Column(name = "scheduled_at", nullable = false)
    private LocalDateTime scheduledAt;

    // 세션 시작 시 READY 상태를 진행 중으로 전환
    public void startSession() {
        this.status = SessionStatus.PROGRESS;
    }

    // 모든 라운드가 끝난 세션을 종료 상태로 전환
    public void endSession() {
        this.status = SessionStatus.END;
    }

    // 소개팅 시작 10분 전부터 개인 대기방 입장이 가능
    public LocalDateTime getWaitingRoomOpenAt() {
        return scheduledAt.minusMinutes(WAITING_ROOM_OPEN_MINUTES);
    }

    // 전체 라운드 기준 세션 종료 시각을 계산
    public LocalDateTime getSessionEndAt() {
        return scheduledAt.plusMinutes((long) totalRounds * roundDurationMin);
    }

    // 현재 시각이 대기방 입장 가능 구간인지 확인
    public boolean canEnterWaitingRoom(LocalDateTime now) {
        return !now.isBefore(getWaitingRoomOpenAt()) && now.isBefore(scheduledAt);
    }

    // 세션 시작 시각이 지났는지 확인
    public boolean hasStarted(LocalDateTime now) {
        return !now.isBefore(scheduledAt);
    }

    // 현재 시각이 실제 1:1 라운드 진행 구간인지 판단
    public boolean isRoundInProgressAt(LocalDateTime now) {
        return hasStarted(now) && now.isBefore(getSessionEndAt());
    }

    // 전체 세션이 완전히 종료되었는지 판단
    public boolean isFinishedAt(LocalDateTime now) {
        return !now.isBefore(getSessionEndAt());
    }

    // 서버 시간을 기준으로 현재 몇 번째 라운드인지 계산
    public int calculateCurrentRound(LocalDateTime now) {
        if (!isRoundInProgressAt(now)) {
            return 0;
        }

        long elapsedSeconds = ChronoUnit.SECONDS.between(scheduledAt, now);
        return (int) Math.min(elapsedSeconds / (roundDurationMin * 60L) + 1, totalRounds);
    }

    // 시작 전에는 시작까지, 진행 중에는 현재 라운드 종료까지 남은 초 계산
    public long calculateRemainSeconds(LocalDateTime now) {
        if (now.isBefore(scheduledAt)) {
            return Math.max(0, ChronoUnit.SECONDS.between(now, scheduledAt));
        }

        if (!isRoundInProgressAt(now)) {
            return 0;
        }

        int currentRound = calculateCurrentRound(now);
        long elapsedSeconds = ChronoUnit.SECONDS.between(scheduledAt, now);
        long roundEndSeconds = (long) currentRound * roundDurationMin * 60L;
        return Math.max(0, roundEndSeconds - elapsedSeconds);
    }
}
