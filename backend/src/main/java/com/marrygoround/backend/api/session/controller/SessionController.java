package com.marrygoround.backend.api.session.controller;

import com.marrygoround.backend.api.session.dto.request.SessionMemoUpsertRequestDto;
import com.marrygoround.backend.api.session.dto.response.CurrentRoundResponseDto;
import com.marrygoround.backend.api.session.dto.response.MySessionResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionApplyResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionMemoResponseDto;
import com.marrygoround.backend.api.session.dto.response.SessionTimerResponseDto;
import com.marrygoround.backend.api.session.service.SessionService;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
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
                    세션 시작 시각, 라운드 시간, 총 라운드 수, 서버 시각을 조회합니다.
                    시작 전 countdown 과 라운드 진행 타이머 표시용 API 입니다.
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
                    JWT 인증 사용자 기준으로 현재 라운드 번호, 남은 시간,
                    상대방 정보와 입장 가능한 방 상태를 조회합니다.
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
            summary = "세션 메모 조회",
            description = """
                    JWT 인증 사용자의 세션 메모를 조회합니다.
                    메모는 세션 종료 후부터 종료 3시간 뒤까지 조회할 수 있고,
                    아직 작성하지 않았으면 빈 문자열을 반환합니다.
                    """
    )
    @GetMapping("/{sessionId}/memo")
    public ResponseEntity<CommonResponse<SessionMemoResponseDto>> getSessionMemo(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                sessionService.getSessionMemo(sessionId, requireUserId(userDetails))
        ));
    }

    @Operation(
            summary = "세션 메모 작성/수정",
            description = """
                    JWT 인증 사용자의 세션 메모를 작성하거나 수정합니다.
                    메모는 세션 종료 후부터 종료 3시간 뒤까지 저장할 수 있고,
                    빈 문자열을 보내면 기존 메모를 비웁니다.
                    """
    )
    @PutMapping("/{sessionId}/memo")
    public ResponseEntity<CommonResponse<SessionMemoResponseDto>> upsertSessionMemo(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId,
            @Valid @RequestBody SessionMemoUpsertRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                sessionService.upsertSessionMemo(sessionId, requireUserId(userDetails), request.getContent())
        ));
    }

    @Operation(
            summary = "소개팅 참여 신청",
            description = """
                    JWT 인증 사용자의 소개팅 참여 신청을 생성합니다.
                    사용자의 availableTime 값에 따라 WEEKDAY 또는 WEEKEND 풀로 분류합니다.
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
                    JWT 인증 사용자의 가장 최근 소개팅 신청 상태를 조회합니다.
                    APPLIED | MATCHED | UNMATCHED | ATTENDED | CANCELLED 상태와
                    배정된 세션 정보가 있으면 함께 반환합니다.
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
            summary = "소개팅 참여 신청 취소",
            description = """
                    JWT 인증 사용자의 소개팅 참여 신청을 취소합니다.
                    APPLIED 상태에서만 취소할 수 있고 MATCHED 이후에는 취소할 수 없습니다.
                    """
    )
    @DeleteMapping("/apply")
    public ResponseEntity<CommonResponse<Void>> cancelSession(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        sessionService.cancelSession(requireUserId(userDetails));
        return ResponseEntity.ok(CommonResponse.success(ResultCode.SESSION_CANCEL_SUCCESS, null));
    }

    // JWT 인증 사용자 ID 를 공통으로 꺼낸다.
    private UUID requireUserId(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }
        return userDetails.getUserId();
    }
}
