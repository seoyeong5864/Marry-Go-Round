package com.marrygoround.backend.api.session.service;

import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.MySessionResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionMemoResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;

import java.util.UUID;

public interface SessionService {

    SessionTimerResponseDto getSessionTimer(UUID sessionId);

    CurrentRoundResponseDto getCurrentRound(UUID sessionId, UUID userId);

    SessionApplyResponseDto applySession(UUID userId);

    void cancelSession(UUID userId);

    MySessionResponseDto getMySession(UUID userId);

    SessionMemoResponseDto getSessionMemo(UUID sessionId, UUID userId);

    SessionMemoResponseDto upsertSessionMemo(UUID sessionId, UUID userId, String content);
}
