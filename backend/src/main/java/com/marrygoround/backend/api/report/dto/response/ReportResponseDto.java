// 신고 접수 응답 DTO
package com.marrygoround.backend.api.report.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
public class ReportResponseDto {

    private UUID reportId;
    private String message;
    private LocalDateTime waitUntil;
}
