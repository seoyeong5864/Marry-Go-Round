package com.marrygoround.backend.api.user.service;

import com.marrygoround.backend.api.user.dto.request.UpdateProfileRequestDto;
import com.marrygoround.backend.api.user.dto.response.PartnerProfileResponseDto;
import com.marrygoround.backend.api.user.dto.response.UserProfileResponseDto;

import java.util.Map;
import java.util.UUID;

public interface UserService {

    Map<String, Object> checkDuplicate(String type, String value, UUID excludeUserId);

    UserProfileResponseDto getMyProfile(UUID userId);

    void updateProfile(UUID userId, UpdateProfileRequestDto request);

    PartnerProfileResponseDto getPartnerProfile(UUID targetUserId);
}
