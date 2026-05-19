package com.marrygoround.backend.api.session.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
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

    private static final long INTER_ROUND_BREAK_MINUTES = 1L;
    private static final long MEMO_EXPIRE_HOURS = 3L;
    private static final long VOTE_OPEN_HOURS = 1L;

    @Column(name = "total_rounds", nullable = false)
    private int totalRounds;

    @Column(name = "round_duration_min", nullable = false)
    private int roundDurationMin;

    @Builder.Default
    @Column(name = "waiting_room_open_min", nullable = false, columnDefinition = "integer default 10")
    private int waitingRoomOpenMin = 10;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SessionStatus status;

    @Column(name = "scheduled_at", nullable = false)
    private LocalDateTime scheduledAt;

    @Column(name = "vote_closed_at")
    private LocalDateTime voteClosedAt;

    // 투표 마감 후 채팅방 생성 완료 여부 (중복 처리 방지용)
    @Column(name = "chat_rooms_created", nullable = false, columnDefinition = "boolean default false")
    private boolean chatRoomsCreated;

    // 채팅방 생성 완료 처리
    public void markChatRoomsCreated() {
        this.chatRoomsCreated = true;
    }

    // 세션을 일반 시작 시점에 맞춰 진행 상태로 바꾼다.
    public void startSession() {
        this.status = SessionStatus.PROGRESS;
    }

    // 테스트용으로 세션 시작 시각을 현재로 당기고 즉시 진행 상태로 바꾼다.
    public void startSessionAt(LocalDateTime scheduledAt) {
        this.scheduledAt = scheduledAt;
        this.status = SessionStatus.PROGRESS;
    }

    // 테스트용으로 라운드 설정을 덮어쓴다 — 페어링 초기화 전에 호출해야 totalRounds가 반영된다.
    public void configureTestDuration(int roundDurationMin, int totalRounds) {
        this.roundDurationMin = roundDurationMin;
        this.totalRounds = totalRounds;
    }

    // 모든 라운드가 끝난 세션을 종료 상태로 바꾸고 투표 마감 시각을 기록한다.
    public void endSession() {
        this.status = SessionStatus.END;
        this.voteClosedAt = getVoteDeadlineAt();
    }

    public LocalDateTime getWaitingRoomOpenAt() {
        return scheduledAt.minusMinutes(waitingRoomOpenMin);
    }

    // 테스트용으로 대기방 오픈 시간을 덮어쓴다.
    public void configureWaitingRoomOpenMin(int minutes) {
        this.waitingRoomOpenMin = minutes;
    }

    // 전체 라운드 기준 세션 종료 시각을 계산한다.
    public LocalDateTime getSessionEndAt() {
        return getRoundEndAt(totalRounds);
    }

    // 세션 종료 후 메모가 Redis 에 남아있는 만료 시각을 계산한다.
    public LocalDateTime getMemoExpireAt() {
        return getSessionEndAt().plusHours(MEMO_EXPIRE_HOURS);
    }

    // 투표 마감 시각은 세션 종료 후 1시간이다.
    public LocalDateTime getVoteDeadlineAt() {
        return getSessionEndAt().plusHours(VOTE_OPEN_HOURS);
    }

    // 현재 시각이 투표 가능 구간(세션 종료 ~ 종료 1시간 후)인지 확인한다.
    public boolean isVoteOpenAt(LocalDateTime now) {
        return !now.isBefore(getSessionEndAt()) && now.isBefore(getVoteDeadlineAt());
    }

    // 현재 시각이 대기방 입장 가능 구간인지 확인한다.
    public boolean canEnterWaitingRoom(LocalDateTime now) {
        return !now.isBefore(getWaitingRoomOpenAt()) && now.isBefore(scheduledAt);
    }

    public boolean isInterRoundWaitingAt(LocalDateTime now) {
        return hasStarted(now) && now.isBefore(getSessionEndAt()) && !isRoundInProgressAt(now);
    }

    public boolean isWaitingRoomActiveAt(LocalDateTime now) {
        return canEnterWaitingRoom(now) || isInterRoundWaitingAt(now);
    }

    // 현재 시각이 세션 시작 이후인지 확인한다.
    public boolean hasStarted(LocalDateTime now) {
        return !now.isBefore(scheduledAt);
    }

    // 현재 시각이 실제 1:1 라운드 진행 구간인지 확인한다.
    public boolean isRoundInProgressAt(LocalDateTime now) {
        return calculateCurrentRound(now) > 0;
    }

    // 현재 시각이 모든 라운드 종료 이후인지 확인한다.
    public boolean isFinishedAt(LocalDateTime now) {
        return !now.isBefore(getSessionEndAt());
    }

    // 메모는 대기방 오픈 시각부터 만료 시각(세션 종료 후 3시간)까지 조회/수정할 수 있다.
    public boolean isMemoAvailableAt(LocalDateTime now) {
        return !now.isBefore(getWaitingRoomOpenAt()) && now.isBefore(getMemoExpireAt());
    }

    // 현재 시각 기준으로 몇 번째 라운드가 진행 중인지 계산한다.
    public int calculateCurrentRound(LocalDateTime now) {
        if (!hasStarted(now) || !now.isBefore(getSessionEndAt())) {
            return 0;
        }

        long elapsedSeconds = ChronoUnit.SECONDS.between(scheduledAt, now);
        long cycleSeconds = getRoundCycleSeconds();
        int roundNumber = (int) (elapsedSeconds / cycleSeconds) + 1;

        if (roundNumber > totalRounds) {
            return 0;
        }

        long offsetWithinCycle = elapsedSeconds % cycleSeconds;
        return offsetWithinCycle < getRoundDurationSeconds() ? roundNumber : 0;
    }

    // 시작 전에는 시작까지, 진행 중에는 현재 라운드 종료까지 남은 초를 계산한다.
    public long calculateRemainSeconds(LocalDateTime now) {
        if (now.isBefore(scheduledAt)) {
            return Math.max(0, ChronoUnit.SECONDS.between(now, scheduledAt));
        }

        int currentRound = calculateCurrentRound(now);
        if (currentRound > 0) {
            return Math.max(0, ChronoUnit.SECONDS.between(now, getRoundEndAt(currentRound)));
        }

        int nextRound = calculateNextRound(now);
        if (nextRound > 0) {
            return Math.max(0, ChronoUnit.SECONDS.between(now, getRoundStartAt(nextRound)));
        }

        return 0;
    }

    public LocalDateTime getRoundStartAt(int roundNumber) {
        validateRoundNumber(roundNumber);
        long offsetMinutes = (long) (roundNumber - 1) * (roundDurationMin + INTER_ROUND_BREAK_MINUTES);
        return scheduledAt.plusMinutes(offsetMinutes);
    }

    public LocalDateTime getRoundEndAt(int roundNumber) {
        return getRoundStartAt(roundNumber).plusMinutes(roundDurationMin);
    }

    // 신고로 강제 퇴장된 사용자가 대기해야 하는 종료 시각 (라운드 종료 + 라운드 간 대기 1분)
    public LocalDateTime getKickedWaitUntil(int roundNumber) {
        return getRoundEndAt(roundNumber).plusMinutes(INTER_ROUND_BREAK_MINUTES);
    }

    private int calculateNextRound(LocalDateTime now) {
        if (now.isBefore(scheduledAt)) {
            return totalRounds > 0 ? 1 : 0;
        }

        if (!isInterRoundWaitingAt(now)) {
            return 0;
        }

        long elapsedSeconds = ChronoUnit.SECONDS.between(scheduledAt, now);
        long cycleSeconds = getRoundCycleSeconds();
        return Math.min((int) (elapsedSeconds / cycleSeconds) + 2, totalRounds);
    }

    private long getRoundDurationSeconds() {
        return roundDurationMin * 60L;
    }

    private long getRoundCycleSeconds() {
        return (roundDurationMin + INTER_ROUND_BREAK_MINUTES) * 60L;
    }

    private void validateRoundNumber(int roundNumber) {
        if (roundNumber < 1 || roundNumber > totalRounds) {
            throw new IllegalArgumentException("roundNumber out of range: " + roundNumber);
        }
    }
}
