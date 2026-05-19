package com.marrygoround.backend.api.session.service;

import com.marrygoround.backend.api.report.repository.ReportKickRedisRepository;
import com.marrygoround.backend.api.session.dto.SessionMemoInfo;
import com.marrygoround.backend.api.round.dto.RoundPairingInfo;
import com.marrygoround.backend.api.round.repository.RoundPairingRedisRepository;
import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.MySessionResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionMemoResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionCheckInRedisRepository;
import com.marrygoround.backend.api.session.repository.SessionMemoRedisRepository;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.user.entity.AvailableTime;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.api.vote.repository.VoteRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SessionServiceImpl implements SessionService {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final SessionMemoRedisRepository sessionMemoRedisRepository;
    private final SessionCheckInRedisRepository sessionCheckInRedisRepository;
    private final UserRepository userRepository;
    private final RoundPairingRedisRepository roundPairingRedisRepository;
    private final ReportKickRedisRepository reportKickRedisRepository;
    private final VoteRepository voteRepository;

    @Override
    public SessionTimerResponseDto getSessionTimer(UUID sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();

        return SessionTimerResponseDto.builder()
                .scheduledAt(session.getScheduledAt())
                .roundDurationSec(session.getRoundDurationSec())
                .totalRounds(session.getTotalRounds())
                .status(resolveRuntimeStatus(session, now))
                .serverTime(now)
                .build();
    }

    @Override
    public CurrentRoundResponseDto getCurrentRound(UUID sessionId, UUID userId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        participantRepository.findBySessionIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        LocalDateTime now = LocalDateTime.now();

        // 대기방 진입 가능 구간이면 체크인 기록 (처음 한 번)
        if (session.canEnterWaitingRoom(now) && !sessionCheckInRedisRepository.isCheckedIn(sessionId, userId)) {
            Duration ttl = Duration.between(now, session.getMemoExpireAt());
            sessionCheckInRedisRepository.markCheckedIn(sessionId, userId, ttl);
        }

        // 세션 시작 후 미체크인 참여자 차단 (scheduledAt + 5분은 Redis 장애 대비 완충 구간, 세션 종료 후엔 차단 해제)
        boolean withinBuffer = now.isBefore(session.getScheduledAt().plusMinutes(5));
        if (session.hasStarted(now) && !session.isFinishedAt(now) && !withinBuffer && !sessionCheckInRedisRepository.isCheckedIn(sessionId, userId)) {
            throw new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED);
        }

        SessionStatus runtimeStatus = resolveRuntimeStatus(session, now);

        boolean waitingRoom = session.isWaitingRoomActiveAt(now);
        boolean roundInProgress = session.isRoundInProgressAt(now);

        int currentRound = roundInProgress ? session.calculateCurrentRound(now) : 0;
        String opponentUserId = null;
        long remainSeconds = session.calculateRemainSeconds(now);

        if (roundInProgress) {
            // 신고로 강제 퇴장된 사용자는 대기방으로 전환
            if (reportKickRedisRepository.isKicked(sessionId, currentRound, userId)) {
                roundInProgress = false;
                waitingRoom = true;
                remainSeconds = Math.max(0, ChronoUnit.SECONDS.between(now, session.getKickedWaitUntil(currentRound)));
            } else {
                Optional<RoundPairingInfo> pairing = roundPairingRedisRepository.findPairing(
                        sessionId.toString(),
                        currentRound,
                        userId.toString()
                );
                opponentUserId = pairing.map(RoundPairingInfo::getPartnerId).orElse(null);
            }
        }

        return CurrentRoundResponseDto.builder()
                .currentRound(currentRound)
                .totalRounds(session.getTotalRounds())
                .roundStatus(mapToRoundStatus(runtimeStatus, waitingRoom))
                .remainSeconds(remainSeconds)
                .opponentUserId(opponentUserId)
                .entryAllowed(waitingRoom || roundInProgress)
                .roomType(waitingRoom ? "WAITING" : roundInProgress ? "ROUND" : "NONE")
                .build();
    }

    @Override
    @Transactional
    public SessionApplyResponseDto applySession(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

        if (hasActiveSessionApplication(userId)) {
            throw new GlobalException(ResultCode.SESSION_ALREADY_APPLIED);
        }

        Pool pool = determinePool(user.getAvailableTime());
        LocalDate scheduledDate = calculateScheduledDate(pool);
        LocalDateTime deadline = scheduledDate.minusDays(2).atTime(23, 59, 0);

        SessionParticipant participant = SessionParticipant.builder()
                .userId(userId)
                .status(SessionParticipantStatus.APPLIED)
                .pool(pool)
                .scheduledDate(scheduledDate)
                .deadline(deadline)
                .appliedAt(LocalDateTime.now())
                .build();

        SessionParticipant saved = participantRepository.save(participant);

        return SessionApplyResponseDto.builder()
                .participationId(saved.getId())
                .pool(pool.name())
                .scheduledDate(scheduledDate)
                .deadline(deadline)
                .status(SessionParticipantStatus.APPLIED.name())
                .message("소개팅 참여 신청이 완료되었습니다. 배치 결과는 알림으로 안내드립니다.")
                .build();
    }

    @Override
    @Transactional
    public void cancelSession(UUID userId) {
        List<SessionParticipant> activeEntries = participantRepository.findByUserIdAndStatusIn(
                userId,
                List.of(SessionParticipantStatus.APPLIED, SessionParticipantStatus.MATCHED)
        );

        if (activeEntries.isEmpty()) {
            throw new GlobalException(ResultCode.SESSION_APPLY_NOT_FOUND);
        }

        SessionParticipant applied = activeEntries.stream()
                .filter(p -> p.getStatus() == SessionParticipantStatus.APPLIED)
                .findFirst()
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_CANCEL_NOT_ALLOWED));

        applied.cancel();
    }

    @Override
    public MySessionResponseDto getMySession(UUID userId) {
        Optional<SessionParticipant> participantOpt =
                participantRepository.findTopByUserIdOrderByAppliedAtDesc(userId);

        if (participantOpt.isEmpty()) {
            return MySessionResponseDto.builder().build();
        }

        SessionParticipant participant = participantOpt.get();

        String scheduledTime = null;
        UUID sessionId = null;
        String deadline = null;
        boolean canEnterWaiting = false;
        boolean isRoundInProgress = false;
        boolean isCheckedIn = false;
        boolean hasVoted = false;
        String voteClosedAt = null;

        if (participant.getStatus() == SessionParticipantStatus.APPLIED) {
            deadline = participant.getDeadline().toString();
        }

        if (participant.getStatus() == SessionParticipantStatus.MATCHED
                && participant.getSessionId() != null) {
            sessionId = participant.getSessionId();
            Session session = sessionRepository.findById(sessionId)
                    .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));
            scheduledTime = session.getScheduledAt().toLocalTime()
                    .format(DateTimeFormatter.ofPattern("HH:mm"));
            LocalDateTime now = LocalDateTime.now();
            canEnterWaiting = session.isWaitingRoomActiveAt(now);
            isRoundInProgress = session.isRoundInProgressAt(now);
            isCheckedIn = sessionCheckInRedisRepository.isCheckedIn(sessionId, userId);
        }

        if (participant.getStatus() == SessionParticipantStatus.ATTENDED
                && participant.getSessionId() != null) {
            sessionId = participant.getSessionId();
            Session session = sessionRepository.findById(sessionId)
                    .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));
            voteClosedAt = session.getVoteDeadlineAt().toString();
            hasVoted = voteRepository.existsBySessionIdAndFromUserId(sessionId, userId);
        }

        return MySessionResponseDto.builder()
                .participationId(participant.getId())
                .status(participant.getStatus().name())
                .pool(participant.getPool().name())
                .scheduledDate(participant.getScheduledDate().toString())
                .scheduledTime(scheduledTime)
                .sessionId(sessionId)
                .deadline(deadline)
                .canEnterWaiting(canEnterWaiting)
                .isRoundInProgress(isRoundInProgress)
                .isCheckedIn(isCheckedIn)
                .hasVoted(hasVoted)
                .voteClosedAt(voteClosedAt)
                .build();
    }

    @Override
    public SessionMemoResponseDto getSessionMemo(UUID sessionId, UUID userId) {
        Session session = getMemoAccessibleSession(sessionId, userId);
        LocalDateTime now = LocalDateTime.now();

        validateMemoAvailable(session, now);

        SessionMemoInfo memoInfo = sessionMemoRedisRepository.find(sessionId, userId)
                .orElse(null);

        return buildSessionMemoResponse(session, memoInfo);
    }

    @Override
    @Transactional
    public SessionMemoResponseDto upsertSessionMemo(UUID sessionId, UUID userId, String content) {
        Session session = getMemoAccessibleSession(sessionId, userId);
        LocalDateTime now = LocalDateTime.now();

        validateMemoAvailable(session, now);

        String normalizedContent = content.trim();
        if (normalizedContent.isEmpty()) {
            sessionMemoRedisRepository.delete(sessionId, userId);
            return buildSessionMemoResponse(session, null);
        }

        SessionMemoInfo memoInfo = SessionMemoInfo.builder()
                .content(normalizedContent)
                .updatedAt(now)
                .build();

        Duration ttl = Duration.between(now, session.getMemoExpireAt());
        sessionMemoRedisRepository.save(sessionId, userId, memoInfo, ttl);

        return buildSessionMemoResponse(session, memoInfo);
    }

    private boolean hasActiveSessionApplication(UUID userId) {
        LocalDateTime now = LocalDateTime.now();
        List<SessionParticipant> activeEntries = participantRepository.findByUserIdAndStatusIn(
                userId,
                List.of(SessionParticipantStatus.APPLIED, SessionParticipantStatus.MATCHED)
        );

        boolean hasApplied = activeEntries.stream()
                .anyMatch(participant -> participant.getStatus() == SessionParticipantStatus.APPLIED);
        if (hasApplied) {
            return true;
        }

        List<UUID> matchedSessionIds = activeEntries.stream()
                .filter(participant -> participant.getStatus() == SessionParticipantStatus.MATCHED)
                .map(SessionParticipant::getSessionId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        if (matchedSessionIds.isEmpty()) {
            return false;
        }

        List<Session> matchedSessions = sessionRepository.findAllById(matchedSessionIds);
        boolean hasOngoingMatch = matchedSessions.stream()
                .anyMatch(session -> !session.isFinishedAt(now));

        if (hasOngoingMatch) {
            return true;
        }

        activeEntries.stream()
                .filter(participant -> participant.getStatus() == SessionParticipantStatus.MATCHED)
                .forEach(SessionParticipant::markAttended);

        return false;
    }

    // 세션 참가자만 메모를 조회/수정할 수 있다.
    private Session getMemoAccessibleSession(UUID sessionId, UUID userId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        participantRepository.findBySessionIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        return session;
    }

    // 메모는 세션 종료 후부터 종료 3시간 뒤까지 사용할 수 있다.
    private void validateMemoAvailable(Session session, LocalDateTime now) {
        if (!session.isMemoAvailableAt(now)) {
            throw new GlobalException(ResultCode.SESSION_MEMO_NOT_AVAILABLE);
        }
    }

    private SessionMemoResponseDto buildSessionMemoResponse(Session session, SessionMemoInfo memoInfo) {
        return SessionMemoResponseDto.builder()
                .sessionId(session.getId())
                .content(memoInfo == null ? "" : memoInfo.getContent())
                .updatedAt(memoInfo == null ? null : memoInfo.getUpdatedAt())
                .expiresAt(session.getMemoExpireAt())
                .build();
    }

    private Pool determinePool(AvailableTime availableTime) {
        if (availableTime == null) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        return switch (availableTime) {
            case WEEKDAY -> Pool.WEEKDAY;
            case WEEKEND -> Pool.WEEKEND;
        };
    }

    private LocalDate calculateScheduledDate(Pool pool) {
        return switch (pool) {
            case WEEKDAY -> nextOccurrenceWithDeadlineCheck(DayOfWeek.WEDNESDAY, pool);
            case WEEKEND -> nextOccurrenceWithDeadlineCheck(DayOfWeek.SATURDAY, pool);
        };
    }

    private LocalDate nextOccurrenceWithDeadlineCheck(DayOfWeek targetDay, Pool pool) {
        LocalDate today = LocalDate.now();
        int daysUntil = (targetDay.getValue() - today.getDayOfWeek().getValue() + 7) % 7;
        LocalDate nextTarget = daysUntil == 0 ? today.plusWeeks(1) : today.plusDays(daysUntil);

        LocalDateTime deadline = nextTarget.minusDays(2).atTime(23, 59, 0);
        if (!LocalDateTime.now().isBefore(deadline)) {
            return nextTarget.plusWeeks(1);
        }

        return nextTarget;
    }

    private SessionStatus resolveRuntimeStatus(Session session, LocalDateTime now) {
        if (session.isFinishedAt(now)) {
            return SessionStatus.END;
        }
        if (session.hasStarted(now)) {
            return SessionStatus.PROGRESS;
        }
        return SessionStatus.READY;
    }

    private String mapToRoundStatus(SessionStatus runtimeStatus, boolean waitingRoom) {
        if (waitingRoom) {
            return "WAITING";
        }
        return switch (runtimeStatus) {
            case READY -> "READY";
            case PROGRESS -> "IN_PROGRESS";
            case END -> "END";
        };
    }
}
