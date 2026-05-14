package com.marrygoround.backend.api.session.scheduler;

import com.marrygoround.backend.api.round.service.RoundPairingService;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import com.marrygoround.backend.api.session.entity.SessionSlot;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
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
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class SessionScheduler {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final RoundPairingService roundPairingService;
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

    private void processBatch(Pool pool, LocalDate scheduledDate) {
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

            log.info("[Batch] AI 매칭 요청 대상 수집: pool={}, date={}, applicants={}", pool, scheduledDate, userIds.size());

            List<List<UUID>> matchedGroups = requestAiBatch(userIds);
            Set<UUID> matchedUserIds = new HashSet<>();

            Map<UUID, SessionParticipant> participantMap = applicants.stream()
                    .collect(Collectors.toMap(SessionParticipant::getUserId, participant -> participant));

            SessionSlot[] slots = SessionSlot.values();
            int slotIndex = 0;

            for (List<UUID> group : matchedGroups) {
                SessionSlot slot = slots[slotIndex % 2];
                slotIndex++;

                Session session = Session.builder()
                        .totalRounds(4)
                        .roundDurationMin(10)
                        .status(SessionStatus.READY)
                        .scheduledAt(slot.toScheduledAt(scheduledDate))
                        .build();

                Session saved = sessionRepository.save(session);
                log.info("[Batch] 세션 생성: sessionId={}, slot={}", saved.getId(), slot);

                for (UUID userId : group) {
                    matchedUserIds.add(userId);
                    SessionParticipant participant = participantMap.get(userId);
                    if (participant != null) {
                        participant.assignSession(saved.getId());
                    }
                }
            }

            for (SessionParticipant participant : applicants) {
                if (!matchedUserIds.contains(participant.getUserId())) {
                    participant.markUnmatched();
                    log.info("[Batch] unmatched 처리: userId={}", participant.getUserId());
                }
            }

            log.info(
                    "[Batch] 매칭 종료: pool={}, matched={}, unmatched={}",
                    pool,
                    matchedUserIds.size(),
                    applicants.size() - matchedUserIds.size()
            );
        });
    }

    private List<List<UUID>> requestAiBatch(List<UUID> userIds) {
        log.warn("[Batch] AI 연동이 아직 없어 unmatched 처리됩니다: applicants={}", userIds.size());
        return List.of();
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
