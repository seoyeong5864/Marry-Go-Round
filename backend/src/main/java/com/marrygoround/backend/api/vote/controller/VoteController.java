// 투표 화면 API 컨트롤러
package com.marrygoround.backend.api.vote.controller;

import com.marrygoround.backend.api.vote.dto.request.VoteSubmitRequestDto;
import com.marrygoround.backend.api.vote.dto.response.VoteDataResponseDto;
import com.marrygoround.backend.api.vote.service.VoteService;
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
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@Tag(name = "vote-controller")
@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class VoteController {

    private final VoteService voteService;

    @Operation(
            summary = "투표 화면 데이터 조회",
            description = """
                    세션 종료 후 투표 화면 진입 시 호출합니다.
                    같은 소개팅 방 중 본인을 제외한 상대 성별 참여자 목록과 내 메모를 반환합니다.
                    투표는 세션 종료 직후부터 1시간 동안만 가능합니다.
                    """
    )
    @GetMapping("/{sessionId}/vote")
    public ResponseEntity<CommonResponse<VoteDataResponseDto>> getVoteData(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                voteService.getVoteData(sessionId, requireUserId(userDetails))
        ));
    }

    @Operation(
            summary = "투표 제출",
            description = """
                    세션 종료 후 투표를 제출합니다.
                    0~2명 선택 가능하며 빈 배열이면 기권입니다.
                    제출 후 수정 불가하며 마감 시간 초과 시 거절됩니다.
                    """
    )
    @PostMapping("/{sessionId}/vote")
    public ResponseEntity<CommonResponse<Void>> submitVote(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId,
            @Valid @RequestBody VoteSubmitRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        voteService.submitVote(sessionId, requireUserId(userDetails), request);
        return ResponseEntity.ok(CommonResponse.success(ResultCode.VOTE_SUBMIT_SUCCESS, null));
    }

    private UUID requireUserId(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }
        return userDetails.getUserId();
    }
}
