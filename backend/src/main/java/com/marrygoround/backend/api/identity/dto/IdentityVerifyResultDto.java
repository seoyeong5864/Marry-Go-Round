// 신분증 OCR 인증 결과 DTO (verified 여부 + OCR 추출값)
package com.marrygoround.backend.api.identity.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class IdentityVerifyResultDto {

    private final boolean verified;
    private final OcrResponseDto ocr;
}
