package com.marrygoround.backend.api.session.service;

import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.SessionSlot;

import java.time.LocalDate;
import java.util.UUID;

public interface SessionService {

    SessionTimerResponseDto getSessionTimer(UUID sessionId);

    CurrentRoundResponseDto getCurrentRound(UUID sessionId, UUID userId);

    SessionApplyResponseDto applySession(UUID userId);

    UUID createTestSession(SessionSlot slot, LocalDate date);
}
