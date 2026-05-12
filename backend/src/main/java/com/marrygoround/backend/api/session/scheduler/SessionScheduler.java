package com.marrygoround.backend.api.session.scheduler;

import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class SessionScheduler {

    private final SessionRepository sessionRepository;

    @Scheduled(fixedDelay = 10_000)
    @Transactional
    public void updateSessionStatuses() {
        LocalDateTime now = LocalDateTime.now();

        // READY → PROGRESS: scheduledAt이 지난 세션 시작
        List<Session> readySessions = sessionRepository.findByStatusAndScheduledAtLessThanEqual(
                SessionStatus.READY, now);
        for (Session session : readySessions) {
            session.startSession();
            tryInitializePairings(session);
            log.info("[Scheduler] 세션 시작: sessionId={}", session.getId());
        }

        // PROGRESS → END: 모든 라운드가 종료된 세션 종료

        List<Session> progressSessions = sessionRepository.findByStatus(SessionStatus.PROGRESS);
        for (Session session : progressSessions) {
            LocalDateTime sessionEndAt = session.getScheduledAt()
                    .plusMinutes((long) session.getTotalRounds() * session.getRoundDurationMin());
            if (!now.isBefore(sessionEndAt)) {
                session.endSession();
                log.info("[Scheduler] 세션 종료: sessionId={}", session.getId());
            }
        }
    }

    // TODO: session_participants 테이블 구현 후 실제 매칭 로직으로 교체
    private void tryInitializePairings(Session session) {
        log.warn("[Scheduler] 라운드 매칭 초기화 미구현: sessionId={} (session_participants 테이블 필요)", session.getId());
    }
}
