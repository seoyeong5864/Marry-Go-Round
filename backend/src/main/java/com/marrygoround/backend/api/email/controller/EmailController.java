package com.marrygoround.backend.api.email.controller;

import com.marrygoround.backend.api.email.dto.request.SendVerificationCodeRequestDto;
import com.marrygoround.backend.api.email.dto.request.VerifyCodeRequestDto;
import com.marrygoround.backend.api.email.service.EmailService;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/email")
@RequiredArgsConstructor
public class EmailController {

    private static final long VERIFICATION_TTL_SECONDS = 300;

    private final EmailService emailService;

    @Operation(summary = "이메일 인증 코드 발송", description = "입력한 이메일로 인증 코드를 발송합니다. 유효 시간은 5분입니다.")
    @PostMapping("/send-code")
    public ResponseEntity<CommonResponse<Map<String, Object>>> sendVerificationCode(
            @Valid @RequestBody SendVerificationCodeRequestDto request) {
        emailService.sendVerificationCode(request.getEmail());
        return ResponseEntity.ok(CommonResponse.success(Map.of(
                "message", "인증 코드를 발송했습니다. 5분 안에 입력해주세요.",
                "expiresIn", VERIFICATION_TTL_SECONDS
        )));
    }

    @Operation(summary = "이메일 인증 코드 검증", description = "발송된 인증 코드의 유효성을 검증합니다.")
    @PostMapping("/verify-code")
    public ResponseEntity<CommonResponse<Map<String, Object>>> verifyCode(
            @Valid @RequestBody VerifyCodeRequestDto request) {
        boolean verified = emailService.verifyCode(request.getEmail(), request.getCode());
        ResultCode resultCode = verified ? ResultCode.EMAIL_VERIFY_SUCCESS : ResultCode.INVALID_VERIFICATION_CODE;
        return ResponseEntity.ok(CommonResponse.success(resultCode, Map.of("verified", verified)));
    }
}
