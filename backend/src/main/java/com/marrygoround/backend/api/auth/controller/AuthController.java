package com.marrygoround.backend.api.auth.controller;

import com.marrygoround.backend.api.auth.dto.request.SignInRequestDto;
import com.marrygoround.backend.api.auth.dto.request.SignupRequestDto;
import com.marrygoround.backend.api.auth.dto.response.SignInResponseDto;
import com.marrygoround.backend.api.auth.dto.response.TokenRefreshResponseDto;
import com.marrygoround.backend.api.auth.service.AuthService;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Operation(summary = "회원가입", description = "이메일, 비밀번호, 프로필 이미지를 포함한 회원가입을 처리합니다.")
    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CommonResponse<Void>> register(
            @Valid @RequestPart SignupRequestDto request,
            @RequestPart List<MultipartFile> images) {
        authService.register(request, images);
        return ResponseEntity.ok(new CommonResponse<>(ResultCode.SIGN_UP_SUCCESS));
    }

    @Operation(summary = "로그인", description = "이메일과 비밀번호로 로그인합니다.")
    @PostMapping("/login")
    public ResponseEntity<CommonResponse<SignInResponseDto>> login(
            @Valid @RequestBody SignInRequestDto request,
            HttpServletResponse response) {
        SignInResponseDto result = authService.signIn(request, response);
        return ResponseEntity.ok(CommonResponse.success(result));
    }

    @Operation(summary = "토큰 갱신", description = "Refresh Token으로 Access Token을 재발급합니다.")
    @PostMapping("/refresh")
    public ResponseEntity<CommonResponse<TokenRefreshResponseDto>> refresh(
            HttpServletRequest request,
            HttpServletResponse response) {
        return ResponseEntity.ok(CommonResponse.success(authService.refresh(request, response)));
    }

    @Operation(summary = "로그아웃", description = "로그아웃 처리 및 Refresh Token을 삭제합니다.")
    @PostMapping("/logout")
    public ResponseEntity<CommonResponse<Void>> logout(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest request,
            HttpServletResponse response) {
        authService.signOut(userDetails.getUserId(), request, response);
        return ResponseEntity.ok(new CommonResponse<>(ResultCode.SIGN_OUT_SUCCESS));
    }
}
