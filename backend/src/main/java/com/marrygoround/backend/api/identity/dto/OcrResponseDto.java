// AI 서버 OCR 응답 DTO
package com.marrygoround.backend.api.identity.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class OcrResponseDto {

    private String name;
    private String birthday;
    private String sex;
}
