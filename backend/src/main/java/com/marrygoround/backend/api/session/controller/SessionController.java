package com.marrygoround.backend.api.session.controller;

import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.SessionSlot;
import com.marrygoround.backend.api.session.service.SessionService;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.UUID;

@Tag(name = "세션", description = "소개팅 세션 API")
@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final SessionService sessionService;

    @Operation(
            summary = "세션 타이머 정보 조회",
            description = """
                    대기방 카운트다운 및 라운드 잔여 시간 계산에 사용합니다.

                    - **READY**: `scheduledAt - serverTime` → 세션 시작까지 남은 시간
                    - **PROGRESS**: `scheduledAt + (roundNumber - 1) * roundDurationMin분 + roundDurationMin분 - serverTime` → 현재 라운드 잔여 시간
                    """
    )
    @GetMapping("/{sessionId}/timer")
    public ResponseEntity<CommonResponse<SessionTimerResponseDto>> getSessionTimer(
            @Parameter(description = "소개팅 세션 ID", required = true)
            @PathVariable UUID sessionId
    ) {
        return ResponseEntity.ok(CommonResponse.success(sessionService.getSessionTimer(sessionId)));
    }

    @Operation(
            summary = "현재 라운드 정보 조회",
            description = """
                    현재 라운드 번호, 남은 시간(초), 상대방 유저 ID를 반환합니다.

                    - **READY**: remainSeconds = 세션 시작까지 남은 시간, opponentUserId = null
                    - **IN_PROGRESS**: remainSeconds = 현재 라운드 종료까지 남은 시간, opponentUserId = 상대방 ID
                    - **END**: remainSeconds = 0, opponentUserId = null
                    """
    )
    @GetMapping("/{sessionId}/rounds/current")
    public ResponseEntity<CommonResponse<CurrentRoundResponseDto>> getCurrentRound(
            @Parameter(description = "소개팅 세션 ID", required = true)
            @PathVariable UUID sessionId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UUID userId = userDetails != null ? userDetails.getUserId() : null;
        return ResponseEntity.ok(CommonResponse.success(sessionService.getCurrentRound(sessionId, userId)));
    }

    @Operation(summary = "[테스트용] 세션 생성", description = "테스트용 세션을 생성하고 UUID를 반환합니다. slot: FIVE_PM(17시) 또는 SEVEN_PM(19시)")
    @PostMapping("/test")
    public ResponseEntity<CommonResponse<UUID>> createTestSession(
            @Parameter(description = "세션 슬롯 (FIVE_PM / SEVEN_PM)", example = "FIVE_PM")
            @RequestParam(defaultValue = "FIVE_PM") SessionSlot slot,
            @Parameter(description = "날짜 (기본: 오늘, 형식: yyyy-MM-dd)", example = "2026-05-11")
            @RequestParam(required = false) LocalDate date
    ) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(CommonResponse.success(sessionService.createTestSession(slot, targetDate)));
    }
}
