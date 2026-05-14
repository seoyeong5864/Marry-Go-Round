package com.marrygoround.backend.api.test.service;

import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.service.SessionService;
import com.marrygoround.backend.api.test.dto.TestSetupResponseDto;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.security.JwtProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TestSetupService {

    private final com.marrygoround.backend.api.session.repository.SessionParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final SessionService sessionService;
    private final JwtProvider jwtProvider;

    // 신청된 사용자 중 즉시 테스트 세션에 배치된 참가자 정보를 한 번에 준비한다.
    public TestSetupResponseDto setup(int roundDurationMin, int totalRounds) {
        UUID sessionId = sessionService.createAndStartImmediateTestSession(roundDurationMin, totalRounds);
        var timer = sessionService.getSessionTimer(sessionId);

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
                .roundDurationMin(timer.getRoundDurationMin())
                .totalRounds(timer.getTotalRounds())
                .scheduledAt(timer.getScheduledAt())
                .participants(participants)
                .build();
    }
}
