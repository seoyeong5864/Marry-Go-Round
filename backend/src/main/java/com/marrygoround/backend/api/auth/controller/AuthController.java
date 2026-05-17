package com.marrygoround.backend.api.auth.controller;

import com.marrygoround.backend.api.auth.dto.request.SignInRequestDto;
import com.marrygoround.backend.api.auth.dto.request.SignupRequestDto;
import com.marrygoround.backend.api.auth.dto.response.SignInResponseDto;
import com.marrygoround.backend.api.auth.dto.response.TokenRefreshResponseDto;
import com.marrygoround.backend.api.auth.service.AuthService;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.CustomUserDetails;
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

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CommonResponse<Void>> register(
            @Valid @RequestPart SignupRequestDto request,
            @RequestPart List<MultipartFile> images) {
        authService.register(request, images);
        return ResponseEntity.ok(new CommonResponse<>(ResultCode.SIGN_UP_SUCCESS));
    }

    @PostMapping("/login")
    public ResponseEntity<CommonResponse<SignInResponseDto>> login(
            @Valid @RequestBody SignInRequestDto request,
            HttpServletResponse response) {
        SignInResponseDto result = authService.signIn(request, response);
        return ResponseEntity.ok(CommonResponse.success(result));
    }

    @PostMapping("/refresh")
    public ResponseEntity<CommonResponse<TokenRefreshResponseDto>> refresh(
            HttpServletRequest request,
            HttpServletResponse response) {
        return ResponseEntity.ok(CommonResponse.success(authService.refresh(request, response)));
    }

    @PostMapping("/logout")
    public ResponseEntity<CommonResponse<Void>> logout(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            HttpServletRequest request,
            HttpServletResponse response) {
        authService.signOut(userDetails.getUserId(), request, response);
        return ResponseEntity.ok(new CommonResponse<>(ResultCode.SIGN_OUT_SUCCESS));
    }
}
