package com.marrygoround.backend.api.session.controller;

import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.MySessionResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@Tag(name = "sessions-controller")
@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final SessionService sessionService;

    @Operation(
            summary = "세션 타이머 조회",
            description = """
                    세션 시작 시각, 라운드 길이, 총 라운드 수, 서버 현재 시각을 조회합니다.
                    프론트에서 countdown 기준 시각을 맞출 때 사용합니다.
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
                    JWT 인증 사용자를 기준으로 현재 라운드, 남은 시간, 상대방, 입장 가능한 방 타입을 조회합니다.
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
            summary = "소개팅 참여 신청",
            description = """
                    JWT 인증 사용자를 기준으로 소개팅 참가 풀에 신청합니다.
                    사용자의 availableTime에 따라 WEEKDAY 또는 WEEKEND 풀로 들어갑니다.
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
            summary = "내 소개팅 신청 현황 조회",
            description = """
                    JWT 인증 사용자의 가장 최근 소개팅 신청 현황을 조회합니다.
                    APPLIED | MATCHED | UNMATCHED | ATTENDED | CANCELLED 상태를 반환하며,
                    신청 내역이 없으면 모든 필드가 null인 응답을 반환합니다.
                    """
    )
    @GetMapping("/my")
    public ResponseEntity<CommonResponse<MySessionResponseDto>> getMySession(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                sessionService.getMySession(requireUserId(userDetails))
        ));
    }

    @Operation(
            summary = "소개팅 참여 취소",
            description = """
                    JWT 인증 사용자의 소개팅 신청을 취소합니다.
                    APPLIED 상태인 신청만 취소 가능하며, MATCHED 이후에는 취소할 수 없습니다.
                    """
    )
    @DeleteMapping("/apply")
    public ResponseEntity<CommonResponse<Void>> cancelSession(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        sessionService.cancelSession(requireUserId(userDetails));
        return ResponseEntity.ok(CommonResponse.success(ResultCode.SESSION_CANCEL_SUCCESS, null));
    }

    // JWT에서 인증 사용자 ID를 안전하게 꺼낸다.
    private UUID requireUserId(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }
        return userDetails.getUserId();
    }
}
