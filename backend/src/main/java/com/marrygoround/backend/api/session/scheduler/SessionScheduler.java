package com.marrygoround.backend.api.session.scheduler;

import com.marrygoround.backend.api.matching.publisher.MatchingRequestPublisher;
import com.marrygoround.backend.api.matching.repository.MatchingBatchRedisRepository;
import com.marrygoround.backend.api.round.service.RoundPairingService;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.user.entity.Gender;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class SessionScheduler {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final RoundPairingService roundPairingService;
    private final MatchingBatchRedisRepository batchRedisRepository;
    private final MatchingRequestPublisher matchingRequestPublisher;
    private final PlatformTransactionManager transactionManager;

    @Scheduled(fixedDelay = 10_000)
    public void updateSessionStatuses() {
        LocalDateTime now = LocalDateTime.now();

        List<Session> readySessions = sessionRepository.findByStatusAndScheduledAtLessThanEqual(SessionStatus.READY, now);
        for (Session session : readySessions) {
            startReadySession(session.getId());
        }

        List<Session> progressSessions = sessionRepository.findByStatus(SessionStatus.PROGRESS);
        for (Session session : progressSessions) {
            endProgressSession(session.getId(), now);
        }
    }

    @Scheduled(cron = "0 0 0 * * TUE")
    public void processWeekdayBatch() {
        LocalDate nextWednesday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.WEDNESDAY));
        processBatch(Pool.WEEKDAY, nextWednesday);
    }

    @Scheduled(cron = "0 0 0 * * FRI")
    public void processWeekendBatch() {
        LocalDate nextSaturday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.SATURDAY));
        processBatch(Pool.WEEKEND, nextSaturday);
    }

    public void processBatch(Pool pool, LocalDate scheduledDate) {
        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            List<SessionParticipant> applicants = participantRepository.findByPoolAndScheduledDateAndStatus(
                    pool, scheduledDate, SessionParticipantStatus.APPLIED
            );

            if (applicants.isEmpty()) {
                log.info("[Batch] 신청자가 없습니다: pool={}, date={}", pool, scheduledDate);
                return;
            }

            List<UUID> userIds = applicants.stream()
                    .map(SessionParticipant::getUserId)
                    .toList();

            Map<UUID, Gender> genderMap = userRepository.findAllById(userIds).stream()
                    .collect(Collectors.toMap(User::getId, User::getGender));

            String batchId = UUID.randomUUID().toString();
            batchRedisRepository.save(batchId, pool, scheduledDate);
            matchingRequestPublisher.publish(batchId, pool, scheduledDate, applicants, genderMap);

            log.info("[Batch] AI 매칭 요청 발행: pool={}, date={}, applicants={}", pool, scheduledDate, applicants.size());
        });
    }

    private void startReadySession(UUID sessionId) {
        try {
            new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
                Session session = sessionRepository.findById(sessionId).orElse(null);
                if (session == null || session.getStatus() != SessionStatus.READY) {
                    return;
                }

                roundPairingService.initializePairingsFromParticipants(session);
                session.startSession();
                log.info("[Scheduler] 세션 시작 완료: sessionId={}", session.getId());
            });
        } catch (GlobalException e) {
            log.error(
                    "[Scheduler] 세션 시작 실패: sessionId={}, code={}, message={}",
                    sessionId,
                    e.getResultCode().getCode(),
                    e.getResultCode().getMessage()
            );
        } catch (Exception e) {
            log.error("[Scheduler] 세션 시작 중 예상치 못한 오류: sessionId={}", sessionId, e);
        }
    }

    private void endProgressSession(UUID sessionId, LocalDateTime now) {
        try {
            new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
                Session session = sessionRepository.findById(sessionId).orElse(null);
                if (session == null || session.getStatus() != SessionStatus.PROGRESS) {
                    return;
                }
                if (now.isBefore(session.getSessionEndAt())) {
                    return;
                }

                session.endSession();
                participantRepository.findBySessionId(sessionId).forEach(SessionParticipant::markAttended);
                log.info("[Scheduler] 세션 종료: sessionId={}", sessionId);
            });
        } catch (GlobalException e) {
            log.error(
                    "[Scheduler] 세션 종료 실패: sessionId={}, code={}, message={}",
                    sessionId,
                    e.getResultCode().getCode(),
                    e.getResultCode().getMessage()
            );
        } catch (Exception e) {
            log.error("[Scheduler] 세션 종료 중 예상치 못한 오류: sessionId={}", sessionId, e);
        }
    }
}
