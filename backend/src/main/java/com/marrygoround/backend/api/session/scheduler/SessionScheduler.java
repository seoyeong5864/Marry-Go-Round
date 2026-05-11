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
import java.util.Objects;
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

    // ─────────────────────────────────────────────────
    // 세션 상태 자동 전환 (10초 주기)
    // ─────────────────────────────────────────────────

    // 10초마다 실행하여 세션의 READY → PROGRESS → END 상태를 자동으로 전환
    @Scheduled(fixedDelay = 10_000)
    @Transactional
    public void updateSessionStatuses() {
        LocalDateTime now = LocalDateTime.now();

        // scheduledAt이 지난 READY 세션을 PROGRESS로 전환하고 라운드 페어링 초기화
        List<Session> readySessions = sessionRepository.findByStatusAndScheduledAtLessThanEqual(SessionStatus.READY, now);
        for (Session session : readySessions) {
            session.startSession();
            tryInitializePairings(session);
            log.info("[Scheduler] 세션 시작: sessionId={}", session.getId());
        }

        // 모든 라운드가 끝난 PROGRESS 세션을 END로 전환
        List<Session> progressSessions = sessionRepository.findByStatus(SessionStatus.PROGRESS);
        for (Session session : progressSessions) {
            if (!now.isBefore(session.getSessionEndAt())) {
                session.endSession();
                log.info("[Scheduler] 세션 종료: sessionId={}", session.getId());
            }
        }
    }

    // ─────────────────────────────────────────────────
    // AI 배치 처리 (주 1회)
    // ─────────────────────────────────────────────────

    // 매주 화요일 자정: 다음 수요일 소개팅 대상자를 AI 서버로 전달하여 그룹 매칭 수행
    @Scheduled(cron = "0 0 0 * * TUE")
    @Transactional
    public void processWeekdayBatch() {
        LocalDate nextWednesday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.WEDNESDAY));
        processBatch(Pool.WEEKDAY, nextWednesday);
    }

    // 매주 금요일 자정: 다음 토요일 소개팅 대상자를 AI 서버로 전달하여 그룹 매칭 수행
    @Scheduled(cron = "0 0 0 * * FRI")
    @Transactional
    public void processWeekendBatch() {
        LocalDate nextSaturday = LocalDate.now().with(TemporalAdjusters.next(DayOfWeek.SATURDAY));
        processBatch(Pool.WEEKEND, nextSaturday);
    }

    // AI 배치 공통 처리: 신청자 수집 → AI 요청 → 세션 생성 → 참가자 session_id 부여 → 미매칭 처리
    private void processBatch(Pool pool, LocalDate scheduledDate) {
        // session_participants에서 해당 풀 + 날짜의 APPLIED 신청자 조회
        List<SessionParticipant> applicants = participantRepository.findByPoolAndScheduledDateAndStatus(
                pool, scheduledDate, SessionParticipantStatus.APPLIED);

        if (applicants.isEmpty()) {
            log.info("[Batch] 신청자 없음: pool={}, date={}", pool, scheduledDate);
            return;
        }

        List<UUID> userIds = applicants.stream().map(SessionParticipant::getUserId).toList();
        log.info("[Batch] AI 배치 요청: pool={}, date={}, 신청자 수={}명", pool, scheduledDate, userIds.size());

        // AI 서버로부터 8명(남4/여4)씩 묶인 그룹 리스트 수신
        List<List<UUID>> matchedGroups = requestAiBatch(userIds);
        Set<UUID> matchedUserIds = new HashSet<>();

        // userId → SessionParticipant 맵으로 변환하여 그룹 배정 시 O(1) 조회
        Map<UUID, SessionParticipant> participantMap = applicants.stream()
                .collect(Collectors.toMap(SessionParticipant::getUserId, p -> p));

        // 5시 / 7시 슬롯 교대 배정으로 서버 부하 분산
        SessionSlot[] slots = SessionSlot.values();
        int slotIndex = 0;

        for (List<UUID> group : matchedGroups) {
            SessionSlot slot = slots[slotIndex % 2];
            slotIndex++;

            // 그룹마다 sessions 테이블에 소개팅 세션 생성
            Session entity = Objects.requireNonNull(Session.builder()
                    .totalRounds(4)
                    .roundDurationMin(10)
                    .status(SessionStatus.READY)
                    .scheduledAt(slot.toScheduledAt(scheduledDate))
                    .build());
            Session saved = sessionRepository.save(entity);
            log.info("[Batch] 세션 생성: sessionId={}, slot={}", saved.getId(), slot);

            // 그룹 내 신청자의 session_id를 부여하고 상태를 MATCHED로 변경
            for (UUID userId : group) {
                matchedUserIds.add(userId);
                SessionParticipant p = participantMap.get(userId);
                if (p != null) p.assignSession(saved.getId());
            }
        }

        // 8명 미달로 매칭되지 못한 신청자를 UNMATCHED 처리
        for (SessionParticipant participant : applicants) {
            if (!matchedUserIds.contains(participant.getUserId())) {
                participant.markUnmatched();
                log.info("[Batch] UNMATCHED: userId={}", participant.getUserId());
            }
        }

        log.info("[Batch] 완료: pool={}, 매칭={}명, 미매칭={}명",
                pool, matchedUserIds.size(), applicants.size() - matchedUserIds.size());
    }

    // ─────────────────────────────────────────────────
    // 내부 메서드
    // ─────────────────────────────────────────────────

    // TODO: 실제 AI 서버 연동 필요 (유사도 기반 8명 매칭, 남4/여4)
    // 현재는 빈 리스트 반환 → 신청자 전원 UNMATCHED 처리
    private List<List<UUID>> requestAiBatch(List<UUID> userIds) {
        log.warn("[Batch] AI 서버 미연동 — 신청자 {}명 전원 UNMATCHED 처리", userIds.size());
        return List.of();
    }

    // 세션 시작 시 참가자 8명으로 라운드별 1:1 페어링을 생성하여 Redis에 저장
    private void tryInitializePairings(Session session) {
        try {
            roundPairingService.initializePairingsFromParticipants(session);
            log.info("[Scheduler] 라운드 페어링 초기화 완료: sessionId={}", session.getId());
        } catch (Exception e) {
            log.error("[Scheduler] 라운드 페어링 초기화 실패: sessionId={}", session.getId(), e);
        }
    }
}
