package com.marrygoround.backend.api.session.entity;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;

class SessionTimingTest {

    private static final LocalDateTime SCHEDULED_AT = LocalDateTime.of(2026, 5, 15, 18, 0);

    @Test
    void sessionEndIncludesInterRoundBreaks() {
        Session session = createSession();

        assertThat(session.getWaitingRoomOpenAt()).isEqualTo(SCHEDULED_AT.minusMinutes(10));
        assertThat(session.getRoundStartAt(1)).isEqualTo(SCHEDULED_AT);
        assertThat(session.getRoundStartAt(2)).isEqualTo(SCHEDULED_AT.plusMinutes(11));
        assertThat(session.getRoundStartAt(3)).isEqualTo(SCHEDULED_AT.plusMinutes(22));
        assertThat(session.getSessionEndAt()).isEqualTo(SCHEDULED_AT.plusMinutes(32));
    }

    @Test
    void waitingRoomIsActiveBeforeStartAndBetweenRounds() {
        Session session = createSession();

        assertThat(session.canEnterWaitingRoom(SCHEDULED_AT.minusMinutes(5))).isTrue();
        assertThat(session.isWaitingRoomActiveAt(SCHEDULED_AT.minusMinutes(5))).isTrue();

        assertThat(session.isRoundInProgressAt(SCHEDULED_AT.plusMinutes(5))).isTrue();
        assertThat(session.calculateCurrentRound(SCHEDULED_AT.plusMinutes(5))).isEqualTo(1);

        LocalDateTime firstBreak = SCHEDULED_AT.plusMinutes(10).plusSeconds(30);
        assertThat(session.isInterRoundWaitingAt(firstBreak)).isTrue();
        assertThat(session.isWaitingRoomActiveAt(firstBreak)).isTrue();
        assertThat(session.isRoundInProgressAt(firstBreak)).isFalse();
        assertThat(session.calculateCurrentRound(firstBreak)).isZero();

        assertThat(session.isRoundInProgressAt(SCHEDULED_AT.plusMinutes(11))).isTrue();
        assertThat(session.calculateCurrentRound(SCHEDULED_AT.plusMinutes(11))).isEqualTo(2);
    }

    @Test
    void remainSecondsTracksRoundEndAndNextRoundStart() {
        Session session = createSession();

        assertThat(session.calculateRemainSeconds(SCHEDULED_AT.minusMinutes(10))).isEqualTo(600);
        assertThat(session.calculateRemainSeconds(SCHEDULED_AT.plusMinutes(5))).isEqualTo(300);
        assertThat(session.calculateRemainSeconds(SCHEDULED_AT.plusMinutes(10).plusSeconds(30))).isEqualTo(30);
        assertThat(session.calculateRemainSeconds(SCHEDULED_AT.plusMinutes(21).plusSeconds(15))).isEqualTo(45);
        assertThat(session.calculateRemainSeconds(SCHEDULED_AT.plusMinutes(31).plusSeconds(59))).isEqualTo(1);
        assertThat(session.calculateRemainSeconds(SCHEDULED_AT.plusMinutes(32))).isZero();
    }

    private Session createSession() {
        return Session.builder()
                .totalRounds(3)
                .roundDurationSec(600)
                .status(SessionStatus.READY)
                .scheduledAt(SCHEDULED_AT)
                .build();
    }
}
