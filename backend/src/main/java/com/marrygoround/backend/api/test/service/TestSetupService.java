// AI 매칭 배치 트리거 및 READY 세션 즉시 시작을 처리하는 로컬 테스트 전용 서비스
package com.marrygoround.backend.api.test.service;

import com.marrygoround.backend.api.round.service.RoundPairingService;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.session.scheduler.SessionScheduler;
import com.marrygoround.backend.api.test.dto.TestSetupResponseDto;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.JwtProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TestSetupService {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final RoundPairingService roundPairingService;
    private final SessionScheduler sessionScheduler;
    private final JwtProvider jwtProvider;

    // AI 응답으로 생성된 READY 세션을 즉시 시작하고 참가자별 accessToken을 반환한다.
    public TestSetupResponseDto setup(UUID sessionId, int roundDurationSec, int totalRounds, LocalDateTime scheduledAt, int waitingRoomSeconds, int interRoundBreakSeconds) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        if (session.getStatus() != SessionStatus.READY) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        // 페어링 초기화 전에 라운드 설정을 덮어써야 totalRounds가 Redis에 올바르게 반영된다.
        session.configureTestDuration(roundDurationSec, totalRounds);
        session.configureWaitingRoomOpenSec(waitingRoomSeconds);
        session.configureInterRoundBreakSec(interRoundBreakSeconds);
        roundPairingService.initializePairingsFromParticipants(session);
        // scheduledAt = 대기방 오픈 시각 + waitingRoomSeconds → 실제 라운드 시작 시각
        session.startSessionAt((scheduledAt != null ? scheduledAt : LocalDateTime.now()).plusSeconds(waitingRoomSeconds));

        List<SessionParticipant> participantsInSession = participantRepository.findBySessionId(sessionId);
        List<UUID> userIds = participantsInSession.stream()
                .map(SessionParticipant::getUserId)
                .toList();

        Map<UUID, User> usersById = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, user -> user));

        List<TestSetupResponseDto.ParticipantInfo> participants = participantsInSession.stream()
                .map(participant -> {
                    User user = usersById.get(participant.getUserId());
                    return TestSetupResponseDto.ParticipantInfo.builder()
                            .userId(user.getId())
                            .email(user.getEmail())
                            .gender(user.getGender().name())
                            .accessToken(jwtProvider.generateAccessToken(user.getId()))
                            .build();
                })
                .toList();

        return TestSetupResponseDto.builder()
                .sessionId(sessionId)
                .roundDurationSec(roundDurationSec)
                .totalRounds(totalRounds)
                .scheduledAt(session.getScheduledAt())
                .participants(participants)
                .build();
    }

    // 투표 마감 시각을 현재 기준으로 지정한 분 후로 덮어쓴다.
    public void setupVote(UUID sessionId, int voteDurationMinutes) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        if (session.getStatus() != SessionStatus.END) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        session.configureVoteClosedAt(voteDurationMinutes);
    }

    // processBatch()를 즉시 실행해 RabbitMQ로 AI 매칭 요청을 발행한다.
    public void triggerBatch(Pool pool, LocalDate scheduledDate) {
        sessionScheduler.processBatch(pool, scheduledDate);
    }
}
