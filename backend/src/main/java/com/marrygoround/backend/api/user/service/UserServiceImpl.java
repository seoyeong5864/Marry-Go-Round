package com.marrygoround.backend.api.user.service;

import com.marrygoround.backend.api.user.dto.request.UpdateProfileRequestDto;
import com.marrygoround.backend.api.user.dto.response.PartnerProfileResponseDto;
import com.marrygoround.backend.api.user.dto.response.UserProfileResponseDto;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.entity.UserImage;
import com.marrygoround.backend.api.user.repository.UserImageRepository;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final UserImageRepository userImageRepository;

    @Override
    public Map<String, Object> checkDuplicate(String type, String value, UUID excludeUserId) {
        boolean available = switch (type) {
            case "email" -> isAvailableEmail(value);
            case "nickname" -> isAvailableNickname(value, excludeUserId);
            default -> throw new GlobalException(ResultCode.INVALID_INPUT);
        };

        String message = switch (type) {
            case "email" -> available ? "사용 가능한 이메일입니다." : "이미 사용 중인 이메일입니다.";
            case "nickname" -> available ? "사용 가능한 닉네임입니다." : "이미 사용 중인 닉네임입니다.";
            default -> "";
        };

        return Map.of("available", available, "message", message);
    }

    @Override
    @Transactional
    public void updateProfile(UUID userId, UpdateProfileRequestDto request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

        String newNickname = request.getNickname();
        if (newNickname != null && !newNickname.equals(user.getNickname())) {
            if (userRepository.existsByNicknameAndIdNot(newNickname, userId)) {
                throw new GlobalException(ResultCode.NICKNAME_ALREADY_EXISTS);
            }
        }

        user.updateProfile(
                request.getNickname(), request.getAvailableTime(), request.getMbti(),
                request.getBio(), request.getHeight(), request.getWeight(),
                request.getDrinking(), request.getSmoking(), request.getReligion(),
                request.getCompany(), request.getJobCategory(), request.getUniversity()
        );

        List<String> regions = request.getPreferredRegions();
        if (regions != null) {
            String region1 = regions.size() > 0 ? regions.get(0) : null;
            String region2 = regions.size() > 1 ? regions.get(1) : null;
            String region3 = regions.size() > 2 ? regions.get(2) : null;
            user.replacePreferredRegions(region1, region2, region3);
        }
    }

    @Override
    public UserProfileResponseDto getMyProfile(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));
        List<UserImage> images = userImageRepository.findByUserIdOrderByDisplayOrderAsc(userId);
        return UserProfileResponseDto.of(user, images);
    }

    @Override
    public PartnerProfileResponseDto getPartnerProfile(UUID targetUserId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));
        List<UserImage> images = userImageRepository.findByUserIdOrderByDisplayOrderAsc(targetUserId);
        return PartnerProfileResponseDto.of(user, images);
    }

    private boolean isAvailableEmail(String email) {
        return !userRepository.existsByEmail(email);
    }

    private boolean isAvailableNickname(String nickname, UUID excludeUserId) {
        if (excludeUserId != null) {
            return !userRepository.existsByNicknameAndIdNot(nickname, excludeUserId);
        }
        return !userRepository.existsByNickname(nickname);
    }
}
