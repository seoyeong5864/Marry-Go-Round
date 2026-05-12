package com.marrygoround.backend.api.session.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.*;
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

    @Column(name = "total_rounds", nullable = false)
    private int totalRounds;

    @Column(name = "round_duration_min", nullable = false)
    private int roundDurationMin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SessionStatus status;

    @Column(name = "scheduled_at", nullable = false)
    private LocalDateTime scheduledAt;

    public void startSession() {
        this.status = SessionStatus.PROGRESS;
    }

    public void endSession() {
        this.status = SessionStatus.END;
    }

    // scheduledAt 기준으로 현재 라운드를 동적으로 계산
    public int calculateCurrentRound() {
        if (status != SessionStatus.PROGRESS) return 0;
        long elapsedSeconds = ChronoUnit.SECONDS.between(scheduledAt, LocalDateTime.now());
        return (int) Math.min(elapsedSeconds / (roundDurationMin * 60L) + 1, totalRounds);
    }

    // 남은 시간(초) 계산: READY=세션 시작까지, PROGRESS=현재 라운드 종료까지
    public long calculateRemainSeconds() {
        LocalDateTime now = LocalDateTime.now();
        if (status == SessionStatus.READY) {
            return Math.max(0, ChronoUnit.SECONDS.between(now, scheduledAt));
        }
        if (status == SessionStatus.PROGRESS) {
            long elapsedSeconds = ChronoUnit.SECONDS.between(scheduledAt, now);
            int currentRound = (int) (elapsedSeconds / (roundDurationMin * 60L)) + 1;
            if (currentRound > totalRounds) return 0;
            long roundEndSeconds = (long) currentRound * roundDurationMin * 60;
            return Math.max(0, roundEndSeconds - elapsedSeconds);
        }
        return 0;
    }
}
