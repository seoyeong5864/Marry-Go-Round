// 신분증 OCR 인증 결과 DTO (status + message + OCR 추출값)
package com.marrygoround.backend.api.identity.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class IdentityVerifyResultDto {

    private final VerifyStatus status;
    private final String message;
    private final OcrResponseDto ocr;
}
