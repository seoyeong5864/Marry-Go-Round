// AI 서버 OCR 응답 DTO
package com.marrygoround.backend.api.identity.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class OcrResponseDto {

    private String name;
    private String birthday;
    private String sex;

    /** 주민번호 뒷자리 마스킹 JPEG (Base64, data URI 접두사 없음) */
    @JsonProperty("masked_image_base64")
    @JsonAlias("maskedImageBase64")
    private String maskedImageBase64;
}
