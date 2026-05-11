package com.marrygoround.backend.api.session.controller;

import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.entity.SessionSlot;
import com.marrygoround.backend.api.session.service.SessionService;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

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
                    세션의 기본 정보(시작 시각, 라운드 수, 라운드 길이)와 서버 현재 시각을 반환합니다.
                    FE는 scheduledAt - serverTime 차이로 카운트다운을 직접 계산할 수 있습니다.
                    """
    )
    @GetMapping("/{sessionId}/timer")
    public ResponseEntity<CommonResponse<SessionTimerResponseDto>> getSessionTimer(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId
    ) {
        return ResponseEntity.ok(CommonResponse.success(sessionService.getSessionTimer(sessionId)));
    }

    @Operation(
            summary = "현재 라운드 상태 조회",
            description = """
                    JWT 인증이 필요합니다. 해당 세션의 참가자만 조회 가능합니다.

                    현재 라운드 번호, 남은 시간(초), 상대방 UUID, 입장 가능 여부를 반환합니다.

                    - **READY**: 소개팅 시작 전 (대기방 입장 불가)
                    - **WAITING**: 소개팅 시작 10분 전 ~ 시작 직전 (개인 대기방 입장 가능)
                    - **IN_PROGRESS**: 라운드 진행 중 (화상 채팅방 입장 가능)
                    - **END**: 모든 라운드 종료
                    """
    )
    @GetMapping("/{sessionId}/rounds/current")
    public ResponseEntity<CommonResponse<CurrentRoundResponseDto>> getCurrentRound(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                sessionService.getCurrentRound(sessionId, requireUserId(userDetails))
        ));
    }

    @Operation(
            summary = "소개팅 신청",
            description = """
                    JWT 인증이 필요합니다.

                    사용자 프로필의 선호 요일(availableTime)에 따라 자동으로 풀이 배정됩니다.
                    - **WEEKDAY** → 다음 수요일 소개팅
                    - **WEEKEND** → 다음 토요일 소개팅

                    APPLIED 또는 MATCHED 상태인 신청이 이미 존재하면 중복 신청으로 거절됩니다. (6001)
                    """
    )
    @PostMapping("/apply")
    public ResponseEntity<CommonResponse<SessionApplyResponseDto>> applySession(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                sessionService.applySession(requireUserId(userDetails))
        ));
    }

    @Operation(
            summary = "[테스트용] 세션 생성",
            description = """
                    테스트용 세션을 생성합니다. 인증 불필요.
                    - slot: FIVE_PM(17시) 또는 SEVEN_PM(19시)
                    - date: 날짜 미입력 시 오늘 날짜로 생성
                    """
    )
    @PostMapping("/test")
    public ResponseEntity<CommonResponse<UUID>> createTestSession(
            @Parameter(description = "시간 슬롯 (FIVE_PM / SEVEN_PM)", example = "FIVE_PM")
            @RequestParam(defaultValue = "FIVE_PM") SessionSlot slot,
            @Parameter(description = "날짜 (yyyy-MM-dd), 미입력 시 오늘", example = "2026-05-14")
            @RequestParam(required = false) LocalDate date
    ) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(CommonResponse.success(sessionService.createTestSession(slot, targetDate)));
    }

    // JWT가 없거나 인증되지 않은 요청을 차단
    private UUID requireUserId(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }
        return userDetails.getUserId();
    }
}
