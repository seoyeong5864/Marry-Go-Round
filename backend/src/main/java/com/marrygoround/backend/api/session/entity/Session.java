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

    private static final long MEMO_EXPIRE_HOURS = 3L;
    private static final long VOTE_OPEN_HOURS = 1L;

    @Column(name = "total_rounds", nullable = false)
    private int totalRounds;

    // 라운드당 진행 시간(초) — 컬럼명은 하위 호환을 위해 round_duration_min 유지
    @Column(name = "round_duration_min", nullable = false)
    private int roundDurationSec;

    // 라운드 사이 대기 시간(초) — 기본값 60초(1분)
    @Builder.Default
    @Column(name = "inter_round_break_sec", nullable = false, columnDefinition = "integer default 60")
    private int interRoundBreakSec = 60;

    // 대기방 오픈 기준 시간(초) — 컬럼명은 하위 호환을 위해 waiting_room_open_min 유지
    @Builder.Default
    @Column(name = "waiting_room_open_min", nullable = false, columnDefinition = "integer default 600")
    private int waitingRoomOpenSec = 600;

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

    public void markChatRoomsCreated() {
        this.chatRoomsCreated = true;
    }

    public void startSession() {
        this.status = SessionStatus.PROGRESS;
    }

    public void startSessionAt(LocalDateTime scheduledAt) {
        this.scheduledAt = scheduledAt;
        this.status = SessionStatus.PROGRESS;
    }

    // 테스트용으로 라운드 설정을 덮어쓴다 — 페어링 초기화 전에 호출해야 totalRounds가 반영된다.
    public void configureTestDuration(int roundDurationSec, int totalRounds) {
        this.roundDurationSec = roundDurationSec;
        this.totalRounds = totalRounds;
    }

    public void endSession() {
        this.status = SessionStatus.END;
        this.voteClosedAt = getVoteDeadlineAt();
    }

    public LocalDateTime getWaitingRoomOpenAt() {
        return scheduledAt.minusSeconds(waitingRoomOpenSec);
    }

    // 테스트용으로 대기방 오픈 시간(초)을 덮어쓴다.
    public void configureWaitingRoomOpenSec(int seconds) {
        this.waitingRoomOpenSec = seconds;
    }

    // 테스트용으로 라운드 사이 대기 시간(초)을 덮어쓴다.
    public void configureInterRoundBreakSec(int seconds) {
        this.interRoundBreakSec = seconds;
    }

    public LocalDateTime getSessionEndAt() {
        return getRoundEndAt(totalRounds);
    }

    public LocalDateTime getMemoExpireAt() {
        return getSessionEndAt().plusHours(MEMO_EXPIRE_HOURS);
    }

    // 투표 마감 시각은 세션 종료 후 1시간이다. 테스트로 덮어쓴 경우 저장된 값을 우선 반환한다.
    public LocalDateTime getVoteDeadlineAt() {
        return voteClosedAt != null ? voteClosedAt : getSessionEndAt().plusHours(VOTE_OPEN_HOURS);
    }

    // 테스트용으로 투표 마감 시각을 현재 시점 기준으로 설정한다.
    public void configureVoteClosedAt(int minutes) {
        this.voteClosedAt = LocalDateTime.now().plusMinutes(minutes);
    }

    public boolean isVoteOpenAt(LocalDateTime now) {
        return !now.isBefore(getSessionEndAt()) && now.isBefore(getVoteDeadlineAt());
    }

    public boolean canEnterWaitingRoom(LocalDateTime now) {
        return !now.isBefore(getWaitingRoomOpenAt()) && now.isBefore(scheduledAt);
    }

    public boolean isInterRoundWaitingAt(LocalDateTime now) {
        return hasStarted(now) && now.isBefore(getSessionEndAt()) && !isRoundInProgressAt(now);
    }

    public boolean isWaitingRoomActiveAt(LocalDateTime now) {
        return canEnterWaitingRoom(now) || isInterRoundWaitingAt(now);
    }

    public boolean hasStarted(LocalDateTime now) {
        return !now.isBefore(scheduledAt);
    }

    public boolean isRoundInProgressAt(LocalDateTime now) {
        return calculateCurrentRound(now) > 0;
    }

    public boolean isFinishedAt(LocalDateTime now) {
        return !now.isBefore(getSessionEndAt());
    }

    public boolean isMemoAvailableAt(LocalDateTime now) {
        return !now.isBefore(getWaitingRoomOpenAt()) && now.isBefore(getMemoExpireAt());
    }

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
        return offsetWithinCycle < roundDurationSec ? roundNumber : 0;
    }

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
        long offsetSeconds = (long) (roundNumber - 1) * (roundDurationSec + interRoundBreakSec);
        return scheduledAt.plusSeconds(offsetSeconds);
    }

    public LocalDateTime getRoundEndAt(int roundNumber) {
        return getRoundStartAt(roundNumber).plusSeconds(roundDurationSec);
    }

    // 신고로 강제 퇴장된 사용자가 대기해야 하는 종료 시각 (라운드 종료 + 라운드 간 대기 60초)
    public LocalDateTime getKickedWaitUntil(int roundNumber) {
        return getRoundEndAt(roundNumber).plusSeconds(interRoundBreakSec);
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

    private long getRoundCycleSeconds() {
        return roundDurationSec + interRoundBreakSec;
    }

    private void validateRoundNumber(int roundNumber) {
        if (roundNumber < 1 || roundNumber > totalRounds) {
            throw new IllegalArgumentException("roundNumber out of range: " + roundNumber);
        }
    }
}
