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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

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

    @Scheduled(fixedDelay = 10_000)
    @Transactional
    public void updateSessionStatuses() {
        LocalDateTime now = LocalDateTime.now();

        // 시작 시각이 지난 READY 세션은 페어링 생성에 성공 시에만 시작
        List<Session> readySessions = sessionRepository.findByStatusAndScheduledAtLessThanEqual(SessionStatus.READY, now);
        for (Session session : readySessions) {
            startReadySession(session);
        }

        // 전체 라운드가 끝난 진행 세션은 종료 상태로 변경
        List<Session> progressSessions = sessionRepository.findByStatus(SessionStatus.PROGRESS);
        for (Session session : progressSessions) {
            if (!now.isBefore(session.getSessionEndAt())) {
                session.endSession();
                log.info("[Scheduler] 세션 종료: sessionId={}", session.getId());
            }
        }
    }

    // 화요일 0시에 평일 풀 참가자를 AI 서버로 요청
    @Scheduled(cron = "0 0 0 * * TUE")
    @Transactional
    public void processWeekdayBatch() {
        LocalDate nextWednesday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.WEDNESDAY));
        processBatch(Pool.WEEKDAY, nextWednesday);
    }

    // 금요일 0시에 주말 풀 참가자를 AI 서버로 요청
    @Scheduled(cron = "0 0 0 * * FRI")
    @Transactional
    public void processWeekendBatch() {
        LocalDate nextSaturday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.SATURDAY));
        processBatch(Pool.WEEKEND, nextSaturday);
    }

    // 세션 생성
    private void processBatch(Pool pool, LocalDate scheduledDate) {
        List<SessionParticipant> applicants = participantRepository.findByPoolAndScheduledDateAndStatus(
                pool, scheduledDate, SessionParticipantStatus.APPLIED
        );

        if (applicants.isEmpty()) {
            log.info("[Batch] 신청자 없음: pool={}, date={}", pool, scheduledDate);
            return;
        }

        List<UUID> userIds = applicants.stream()
                .map(SessionParticipant::getUserId)
                .toList();

        log.info("[Batch] AI 매칭 요청: pool={}, date={}, applicants={}", pool, scheduledDate, userIds.size());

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
                "[Batch] 처리 완료: pool={}, matched={}, unmatched={}",
                pool,
                matchedUserIds.size(),
                applicants.size() - matchedUserIds.size()
        );
    }

    // 매칭 결과
    private List<List<UUID>> requestAiBatch(List<UUID> userIds) {
        log.warn("[Batch] AI 응답 미구현 상태로 unmatched 처리 예정: applicants={}", userIds.size());
        return List.of();
    }

    // 라운드 페어링 성공 시에만 세션 시작
    private void startReadySession(Session session) {
        try {
            roundPairingService.initializePairingsFromParticipants(session);
            session.startSession();
            log.info("[Scheduler] 세션 시작 및 페어링 초기화 완료: sessionId={}", session.getId());
        } catch (Exception e) {
            log.error("[Scheduler] 페어링 초기화 실패로 세션 시작 보류: sessionId={}", session.getId(), e);
        }
    }
}
