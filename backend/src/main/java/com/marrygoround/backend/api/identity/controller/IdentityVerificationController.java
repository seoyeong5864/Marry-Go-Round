// 신분증 OCR 인증 API 컨트롤러
package com.marrygoround.backend.api.identity.controller;

import com.marrygoround.backend.api.identity.dto.IdentityVerifyResultDto;
import com.marrygoround.backend.api.identity.service.IdentityVerificationService;
import com.marrygoround.backend.global.response.CommonResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/id-card")
@RequiredArgsConstructor
public class IdentityVerificationController {

    private final IdentityVerificationService identityVerificationService;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CommonResponse<Map<String, Object>>> verify(
            @RequestParam String email,
            @RequestParam String name,
            @RequestParam String birth,
            @RequestParam String gender,
            @RequestParam MultipartFile idCardImage) {
        IdentityVerifyResultDto result = identityVerificationService.verify(email, name, birth, gender, idCardImage);
        if (result.isVerified()) {
            return ResponseEntity.ok(CommonResponse.success(Map.of(
                    "verified", true,
                    "message", "신분증 인증이 완료되었습니다. 원본 이미지는 즉시 삭제됩니다.",
                    "ocr", result.getOcr()
            )));
        }
        return ResponseEntity.ok(CommonResponse.success(Map.of("verified", false, "ocr", result.getOcr())));
    }
}
