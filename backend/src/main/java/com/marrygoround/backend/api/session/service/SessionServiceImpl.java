package com.marrygoround.backend.api.session.service;

import com.marrygoround.backend.api.round.dto.RoundPairingInfo;
import com.marrygoround.backend.api.round.repository.RoundPairingRedisRepository;
import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import com.marrygoround.backend.api.session.entity.SessionSlot;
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

    /**
     * 세션 타이머 정보 조회
     *
     * FE가 카운트다운을 계산할 수 있도록 세션 시작 시각, 라운드 길이, 서버 현재 시각을 반환합니다.
     *
     * @param sessionId 조회할 세션 ID
     * @return 세션 시작 시각, 라운드 수, 라운드 길이, 현재 상태, 서버 시각
     * @throws GlobalException 세션이 존재하지 않는 경우 (SESSION_NOT_FOUND)
     */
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

    /**
     * 현재 라운드 상태 조회
     *
     * 처리 순서:
     *   1. 세션 조회 및 해당 세션의 참가자 본인 여부 확인 (비참가자 접근 차단)
     *   2. 현재 시각 기준으로 대기방 진입 가능 여부 및 라운드 진행 여부 판단
     *   3. 라운드 진행 중이면 Redis에서 현재 상대방 UUID 조회
     *
     * @param sessionId 조회할 세션 ID
     * @param userId    요청한 사용자 ID
     * @return 현재 라운드 번호, 남은 시간(초), 상대방 UUID, 입장 가능 여부, 방 종류
     * @throws GlobalException 세션이 존재하지 않는 경우 (SESSION_NOT_FOUND)
     * @throws GlobalException 해당 세션의 참가자가 아닌 경우 (SESSION_ENTRY_NOT_ALLOWED)
     */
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

    /**
     * 소개팅 신청
     *
     * 처리 순서:
     *   1. 사용자의 availableTime(WEEKDAY/WEEKEND)으로 배정 풀 결정
     *   2. 풀에 따라 다음 수요일(WEEKDAY) 또는 토요일(WEEKEND) 날짜 계산
     *   3. APPLIED 또는 MATCHED 상태인 신청이 이미 존재하면 중복 신청 차단
     *   4. session_participants 테이블에 신청 정보 저장
     *
     * @param userId 신청하는 사용자 ID
     * @return 신청 ID, 배정 풀, 예정 날짜, 취소 마감일시, 신청 상태, 안내 문구
     * @throws GlobalException 사용자가 존재하지 않는 경우 (USER_NOT_FOUND)
     * @throws GlobalException 이미 진행 중인 신청(APPLIED/MATCHED)이 있는 경우 (SESSION_ALREADY_APPLIED)
     */
    @Override
    @Transactional
    public SessionApplyResponseDto applySession(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

        Pool pool = determinePool(user.getAvailableTime());
        LocalDate scheduledDate = calculateScheduledDate(pool);
        LocalDateTime deadline = calculateDeadline(pool, scheduledDate);

        // TODO: 동시성 이슈 방지를 위해 향후 Unique Index 또는 분산 락/비관적 락 도입 고려해보기
        if (participantRepository.existsByUserIdAndStatusIn(
                userId,
                List.of(SessionParticipantStatus.APPLIED, SessionParticipantStatus.MATCHED)
        )) {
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
                .message("소개팅 참여 신청이 완료되었습니다. 배치 결과는 알림으로 안내드립니다.")
                .build();
    }

    /**
     * 테스트용 세션 생성
     *
     * @param slot 시간 슬롯 (FIVE_PM: 17시, SEVEN_PM: 19시)
     * @param date 소개팅 날짜
     * @return 생성된 세션 ID
     */
    @Override
    @Transactional
    public UUID createTestSession(SessionSlot slot, LocalDate date) {
        Session session = Session.builder()
                .totalRounds(4)
                .roundDurationMin(10)
                .status(SessionStatus.READY)
                .scheduledAt(slot.toScheduledAt(date))
                .build();

        return sessionRepository.save(session).getId();
    }

    /**
     * 사용자의 availableTime을 배치 풀(WEEKDAY/WEEKEND)로 변환한다.
     *
     * @param availableTime 사용자 프로필의 선호 요일
     * @return 소개팅 배치 풀
     */
    private Pool determinePool(AvailableTime availableTime) {
        if (availableTime == null) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }
        
        return switch (availableTime) {
            case WEEKDAY -> Pool.WEEKDAY;
            case WEEKEND -> Pool.WEEKEND;
        };
    }

    /**
     * 풀별 신청 취소 마감 일시를 계산한다.
     *
     * AI 배치 전날 23:59까지 취소 허용:
     *   - WEEKDAY: 수요일 소개팅, 화요일 배치 → 마감 월요일 23:59 (수요일 - 2일)
     *   - WEEKEND: 토요일 소개팅, 금요일 배치 → 마감 목요일 23:59 (토요일 - 2일)
     */
    private LocalDateTime calculateDeadline(Pool pool, LocalDate scheduledDate) {
        return switch (pool) {
            case WEEKDAY -> scheduledDate.minusDays(2).atTime(23, 59, 0); // 월요일
            case WEEKEND -> scheduledDate.minusDays(2).atTime(23, 59, 0); // 목요일
        };
    }

    /**
     * 풀 종류에 따라 다음 소개팅 예정 날짜를 계산한다.
     *
     * @param pool 배치 풀 (WEEKDAY: 수요일, WEEKEND: 토요일)
     * @return 다음 소개팅 날짜
     */
    private LocalDate calculateScheduledDate(Pool pool) {
        return switch (pool) {
            case WEEKDAY -> nextOccurrenceWithDeadlineCheck(DayOfWeek.WEDNESDAY, pool);
            case WEEKEND -> nextOccurrenceWithDeadlineCheck(DayOfWeek.SATURDAY, pool);
        };
    }

    /**
     * 오늘 이후 가장 가까운 특정 요일 날짜를 반환한다.
     * 단, 해당 날짜의 취소 마감일이 이미 지났다면 그 다음 주 요일을 반환한다.
     *
     * @param targetDay 찾을 요일
     * @param pool      해당 풀 (마감일 계산용)
     * @return 다음 해당 요일의 날짜
     */
    private LocalDate nextOccurrenceWithDeadlineCheck(DayOfWeek targetDay, Pool pool) {
        LocalDate today = LocalDate.now();
        int daysUntil = (targetDay.getValue() - today.getDayOfWeek().getValue() + 7) % 7;
        LocalDate nextTarget = daysUntil == 0 ? today.plusWeeks(1) : today.plusDays(daysUntil);
        
        LocalDateTime deadline = calculateDeadline(pool, nextTarget);
        if (!LocalDateTime.now().isBefore(deadline)) {
            // 마감일이 이미 지났다면 1주일 뒤로 배정
            return nextTarget.plusWeeks(1);
        }
        
        return nextTarget;
    }

    /**
     * DB 저장 상태와 무관하게 현재 시각 기준 세션 표시 상태를 계산한다.
     *
     * @param session 세션 엔티티
     * @param now     현재 서버 시각
     * @return 현재 시각 기준 세션 상태 (READY / PROGRESS / END)
     */
    private SessionStatus resolveRuntimeStatus(Session session, LocalDateTime now) {
        if (session.isFinishedAt(now)) {
            return SessionStatus.END;
        }
        if (session.hasStarted(now)) {
            return SessionStatus.PROGRESS;
        }
        return SessionStatus.READY;
    }

    /**
     * 세션 상태와 대기방 여부를 FE에 전달할 문자열 상태값으로 변환한다.
     *
     * @param runtimeStatus 현재 시각 기준 세션 상태
     * @param waitingRoom   대기방 입장 가능 구간 여부
     * @return READY / WAITING / IN_PROGRESS / END 중 하나
     */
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
