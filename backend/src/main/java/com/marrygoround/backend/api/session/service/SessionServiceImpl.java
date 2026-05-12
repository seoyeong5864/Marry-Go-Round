package com.marrygoround.backend.api.session.service;

import com.marrygoround.backend.api.round.dto.RoundPairingInfo;
import com.marrygoround.backend.api.round.repository.RoundPairingRedisRepository;
import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionSlot;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SessionServiceImpl implements SessionService {

    private final SessionRepository sessionRepository;
    private final RoundPairingRedisRepository roundPairingRedisRepository;

    @Override
    public SessionTimerResponseDto getSessionTimer(UUID sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        return SessionTimerResponseDto.builder()
                .scheduledAt(session.getScheduledAt())
                .roundDurationMin(session.getRoundDurationMin())
                .totalRounds(session.getTotalRounds())
                .status(session.getStatus())
                .serverTime(LocalDateTime.now())
                .build();
    }

    @Override
    public CurrentRoundResponseDto getCurrentRound(UUID sessionId, UUID userId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        SessionStatus status = session.getStatus();
        int currentRound = 0;
        String opponentUserId = null;

        if (status == SessionStatus.PROGRESS) {
            currentRound = session.calculateCurrentRound();
            if (userId != null) {
                Optional<RoundPairingInfo> pairing = roundPairingRedisRepository.findPairing(
                        sessionId.toString(), currentRound, userId.toString()
                );
                opponentUserId = pairing.map(RoundPairingInfo::getPartnerId).orElse(null);
            }
        }

        return CurrentRoundResponseDto.builder()
                .currentRound(currentRound)
                .totalRounds(session.getTotalRounds())
                .roundStatus(mapToRoundStatus(status))
                .remainSeconds(session.calculateRemainSeconds())
                .opponentUserId(opponentUserId)
                .build();
    }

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

    private String mapToRoundStatus(SessionStatus status) {
        return switch (status) {
            case READY -> "READY";
            case PROGRESS -> "IN_PROGRESS";
            case END -> "END";
        };
    }
}
