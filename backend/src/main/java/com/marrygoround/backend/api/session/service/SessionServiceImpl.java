package com.marrygoround.backend.api.session.service;

import com.marrygoround.backend.api.round.dto.RoundPairingInfo;
import com.marrygoround.backend.api.round.repository.RoundPairingRedisRepository;
import com.marrygoround.backend.api.round.service.RoundPairingService;
import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.user.entity.AvailableTime;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SessionServiceImpl implements SessionService {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final RoundPairingRedisRepository roundPairingRedisRepository;
    private final RoundPairingService roundPairingService;

    @Override
    public SessionTimerResponseDto getSessionTimer(UUID sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();

        return SessionTimerResponseDto.builder()
                .scheduledAt(session.getScheduledAt())
                .roundDurationMin(session.getRoundDurationMin())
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
        SessionStatus runtimeStatus = resolveRuntimeStatus(session, now);

        boolean waitingRoom = session.canEnterWaitingRoom(now);
        boolean roundInProgress = session.isRoundInProgressAt(now);

        int currentRound = roundInProgress ? session.calculateCurrentRound(now) : 0;
        String opponentUserId = null;

        if (roundInProgress) {
            Optional<RoundPairingInfo> pairing = roundPairingRedisRepository.findPairing(
                    sessionId.toString(),
                    currentRound,
                    userId.toString()
            );
            opponentUserId = pairing.map(RoundPairingInfo::getPartnerId).orElse(null);
        }

        return CurrentRoundResponseDto.builder()
                .currentRound(currentRound)
                .totalRounds(session.getTotalRounds())
                .roundStatus(mapToRoundStatus(runtimeStatus, waitingRoom))
                .remainSeconds(session.calculateRemainSeconds(now))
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

        Pool pool = determinePool(user.getAvailableTime());
        LocalDate scheduledDate = calculateScheduledDate(pool);
        LocalDateTime deadline = calculateDeadline(pool, scheduledDate);

        if (hasActiveSessionApplication(userId)) {
            throw new GlobalException(ResultCode.SESSION_ALREADY_APPLIED);
        }

        SessionParticipant participant = SessionParticipant.builder()
                .userId(userId)
                .pool(pool)
                .scheduledDate(scheduledDate)
                .deadline(deadline)
                .status(SessionParticipantStatus.APPLIED)
                .appliedAt(LocalDateTime.now())
                .build();

        SessionParticipant saved = participantRepository.save(participant);

        return SessionApplyResponseDto.builder()
                .participationId(saved.getId())
                .pool(pool.name())
                .scheduledDate(scheduledDate)
                .deadline(deadline)
                .status(SessionParticipantStatus.APPLIED.name())
                .message("소개팅 참여 신청이 완료되었습니다. 결과는 추후 확인할 수 있습니다.")
                .build();
    }

    @Override
    @Transactional
    public UUID createAndStartImmediateTestSession(int roundDurationMin, int totalRounds) {
        validateTestSettings(roundDurationMin, totalRounds);

        List<SessionParticipant> appliedParticipants = participantRepository
                .findByStatusAndSessionIdIsNull(SessionParticipantStatus.APPLIED).stream()
                .sorted(Comparator
                        .comparing(SessionParticipant::getAppliedAt)
                        .thenComparing(SessionParticipant::getId))
                .toList();

        if (appliedParticipants.size() < 8) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        List<SessionParticipant> matchedParticipants = appliedParticipants.stream()
                .limit(8)
                .toList();

        LocalDateTime now = LocalDateTime.now();
        Session session = Session.builder()
                .totalRounds(totalRounds)
                .roundDurationMin(roundDurationMin)
                .status(SessionStatus.READY)
                .scheduledAt(now)
                .build();

        Session savedSession = sessionRepository.save(session);

        matchedParticipants.forEach(participant -> participant.assignSession(savedSession.getId()));
        participantRepository.flush();

        roundPairingService.initializePairingsFromParticipants(savedSession);
        savedSession.startSessionAt(now);

        return savedSession.getId();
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
                .filter(java.util.Objects::nonNull)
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

    private Pool determinePool(AvailableTime availableTime) {
        if (availableTime == null) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        return switch (availableTime) {
            case WEEKDAY -> Pool.WEEKDAY;
            case WEEKEND -> Pool.WEEKEND;
        };
    }

    private LocalDateTime calculateDeadline(Pool pool, LocalDate scheduledDate) {
        return switch (pool) {
            case WEEKDAY -> scheduledDate.minusDays(2).atTime(23, 59, 0);
            case WEEKEND -> scheduledDate.minusDays(2).atTime(23, 59, 0);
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

        LocalDateTime deadline = calculateDeadline(pool, nextTarget);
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

    private void validateTestSettings(int roundDurationMin, int totalRounds) {
        if (roundDurationMin < 1) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        if (totalRounds < 1 || totalRounds > 4) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }
    }
}
