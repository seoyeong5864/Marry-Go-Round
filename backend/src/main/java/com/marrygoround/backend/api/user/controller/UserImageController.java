// 유저 이미지 업로드/삭제/조회 API 컨트롤러
package com.marrygoround.backend.api.user.controller;

import com.marrygoround.backend.api.user.dto.response.UserImageResponseDto;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.messaging.ImageTagSource;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.api.user.service.UserImageService;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users/me/images")
@RequiredArgsConstructor
public class UserImageController {

    private final UserImageService userImageService;
    private final UserRepository userRepository;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CommonResponse<Map<String, Object>>> upload(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam("images") List<MultipartFile> files) {
        User user = userRepository.findById(userDetails.getUserId())
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));
        List<UserImageResponseDto> uploaded = userImageService.upload(user, files, ImageTagSource.PROFILE_UPDATE);
        return ResponseEntity.ok(CommonResponse.success(Map.of("uploadedImages", uploaded)));
    }

    @DeleteMapping("/{imageId}")
    public ResponseEntity<CommonResponse<Void>> delete(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable UUID imageId) {
        User user = userRepository.findById(userDetails.getUserId())
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));
        userImageService.delete(user, imageId);
        return ResponseEntity.ok(CommonResponse.success(null));
    }

    @PatchMapping("/{imageId}/representative")
    public ResponseEntity<CommonResponse<UserImageResponseDto>> setRepresentative(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable UUID imageId) {
        User user = userRepository.findById(userDetails.getUserId())
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));
        return ResponseEntity.ok(CommonResponse.success(userImageService.setRepresentative(user, imageId)));
    }

    @GetMapping
    public ResponseEntity<CommonResponse<Map<String, Object>>> getImages(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<UserImageResponseDto> images = userImageService.getImages(userDetails.getUserId());
        return ResponseEntity.ok(CommonResponse.success(Map.of("images", images)));
    }
}
