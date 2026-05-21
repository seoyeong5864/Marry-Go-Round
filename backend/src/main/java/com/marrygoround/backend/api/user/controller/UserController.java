package com.marrygoround.backend.api.user.controller;

import com.marrygoround.backend.api.user.dto.request.UpdateProfileRequestDto;
import com.marrygoround.backend.api.user.dto.response.PartnerProfileResponseDto;
import com.marrygoround.backend.api.user.dto.response.UserProfileResponseDto;
import com.marrygoround.backend.api.user.service.UserService;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @Operation(summary = "이메일/닉네임 중복 검증", description = "회원가입 시 이메일 또는 닉네임 중복 여부를 확인합니다.")
    @GetMapping("/check")
    public ResponseEntity<CommonResponse<Map<String, Object>>> checkDuplicate(
            @RequestParam String type,
            @RequestParam String value,
            @RequestParam(required = false) UUID excludeUserId) {
        return ResponseEntity.ok(CommonResponse.success(userService.checkDuplicate(type, value, excludeUserId)));
    }

    @Operation(summary = "내 프로필 조회", description = "로그인한 사용자의 프로필 정보를 조회합니다.")
    @GetMapping("/me")
    public ResponseEntity<CommonResponse<UserProfileResponseDto>> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(CommonResponse.success(userService.getMyProfile(userDetails.getUserId())));
    }

    @Operation(summary = "내 프로필 수정", description = "로그인한 사용자의 프로필 정보를 수정합니다.")
    @PatchMapping("/me")
    public ResponseEntity<CommonResponse<Map<String, Object>>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody UpdateProfileRequestDto request) {
        userService.updateProfile(userDetails.getUserId(), request);
        return ResponseEntity.ok(CommonResponse.success(Map.of("message", "프로필이 수정되었습니다.")));
    }

    @Operation(summary = "상대방 프로필 조회", description = "상대방의 프로필 정보를 조회합니다.")
    @GetMapping("/{userId}/profile")
    public ResponseEntity<CommonResponse<PartnerProfileResponseDto>> getPartnerProfile(
            @PathVariable UUID userId) {
        return ResponseEntity.ok(CommonResponse.success(userService.getPartnerProfile(userId)));
    }
}
