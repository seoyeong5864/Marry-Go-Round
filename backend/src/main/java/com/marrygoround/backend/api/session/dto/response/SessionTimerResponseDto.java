package com.marrygoround.backend.api.session.dto.response;

import com.marrygoround.backend.api.session.entity.SessionStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
@Schema(description = "세션 타이머 응답")
public class SessionTimerResponseDto {

    @Schema(description = "세션 시작 예정 시각", example = "2025-05-11T19:00:00")
    private LocalDateTime scheduledAt;

    @Schema(description = "라운드당 진행 시간 (초)", example = "600")
    private int roundDurationSec;

    @Schema(description = "총 라운드 수", example = "4")
    private int totalRounds;

    @Schema(description = "세션 상태 (READY: 대기, PROGRESS: 진행 중, END: 종료)", example = "PROGRESS")
    private SessionStatus status;

    @Schema(description = "서버 현재 시각 — 클라이언트 시계 오차 보정용", example = "2025-05-11T19:05:00")
    private LocalDateTime serverTime;
}
