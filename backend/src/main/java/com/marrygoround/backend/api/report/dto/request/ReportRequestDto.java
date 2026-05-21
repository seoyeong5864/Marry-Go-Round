// 신고 접수 요청 DTO
package com.marrygoround.backend.api.report.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Getter
@NoArgsConstructor
public class ReportRequestDto {

    @NotNull(message = "신고 대상 사용자 ID는 필수입니다.")
    private UUID reportedUserId;

    @NotBlank(message = "신고 사유는 필수입니다.")
    @Size(max = 500, message = "신고 사유는 500자 이하여야 합니다.")
    private String reason;
}
