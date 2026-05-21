// 신고 접수 API 컨트롤러
package com.marrygoround.backend.api.report.controller;

import com.marrygoround.backend.api.report.dto.request.ReportRequestDto;
import com.marrygoround.backend.api.report.dto.response.ReportResponseDto;
import com.marrygoround.backend.api.report.service.ReportService;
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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@Tag(name = "report-controller")
@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @Operation(
            summary = "신고 접수",
            description = """
                    1:1 라운드 진행 중 상대방을 신고합니다.
                    신고 접수 후 신고자와 피신고자 모두 해당 라운드에서 퇴장되어
                    남은 라운드 시간 + 1분 대기 시간 동안 대기방에 머물게 됩니다.
                    """
    )
    @PostMapping("/{sessionId}/reports")
    public ResponseEntity<CommonResponse<ReportResponseDto>> submitReport(
            @Parameter(description = "세션 ID", required = true)
            @PathVariable UUID sessionId,
            @Valid @RequestBody ReportRequestDto request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        if (userDetails == null) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }
        ReportResponseDto response = reportService.submitReport(sessionId, userDetails.getUserId(), request);
        return ResponseEntity.ok(CommonResponse.success(ResultCode.REPORT_SUBMIT_SUCCESS, response));
    }
}
