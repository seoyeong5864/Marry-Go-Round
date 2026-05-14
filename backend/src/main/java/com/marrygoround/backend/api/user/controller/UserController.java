package com.marrygoround.backend.api.user.controller;

import com.marrygoround.backend.api.user.dto.response.UserProfileResponseDto;
import com.marrygoround.backend.api.user.service.UserService;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // 이메일 & 닉네임 중복 검증 API (회원가입 과정에서 사용)
    @GetMapping("/check")
    public ResponseEntity<CommonResponse<Map<String, Object>>> checkDuplicate(
            @RequestParam String type,
            @RequestParam String value) {
        return ResponseEntity.ok(CommonResponse.success(userService.checkDuplicate(type, value)));
    }

    // 내 프로필 조회 API
    @GetMapping("/me")
    public ResponseEntity<CommonResponse<UserProfileResponseDto>> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(CommonResponse.success(userService.getMyProfile(userDetails.getUserId())));
    }
}
