// 신분증 OCR 인증 API 컨트롤러
package com.marrygoround.backend.api.identity.controller;

import com.marrygoround.backend.api.identity.dto.IdentityVerifyResultDto;
import com.marrygoround.backend.api.identity.service.IdentityVerificationService;
import com.marrygoround.backend.global.response.CommonResponse;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth/id-card")
@RequiredArgsConstructor
public class IdentityVerificationController {

    private final IdentityVerificationService identityVerificationService;

    @Operation(summary = "신분증 OCR 인증", description = "신분증 이미지를 업로드하여 OCR로 신원을 인증합니다.")
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CommonResponse<Map<String, Object>>> verify(
            @RequestParam String email,
            @RequestParam String name,
            @RequestParam String birth,
            @RequestParam String gender,
            @RequestParam MultipartFile idCardImage) {
        IdentityVerifyResultDto result = identityVerificationService.verify(email, name, birth, gender, idCardImage);

        Map<String, Object> body = new HashMap<>();
        body.put("status", result.getStatus());
        body.put("message", result.getMessage());
        body.put("ocr", toOcrMap(result.getOcr()));

        if (result.getOcr() != null && result.getOcr().getMaskedImageBase64() != null) {
            body.put("maskedImageBase64", result.getOcr().getMaskedImageBase64());
        }

        return ResponseEntity.ok(CommonResponse.success(body));
    }

    private static Map<String, Object> toOcrMap(com.marrygoround.backend.api.identity.dto.OcrResponseDto ocr) {
        if (ocr == null) {
            return Map.of();
        }
        Map<String, Object> map = new HashMap<>();
        map.put("name", ocr.getName());
        map.put("birthday", ocr.getBirthday());
        map.put("sex", ocr.getSex());
        if (ocr.getMaskedImageBase64() != null) {
            map.put("maskedImageBase64", ocr.getMaskedImageBase64());
        }
        return map;
    }
}
