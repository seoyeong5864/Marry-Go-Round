package com.marrygoround.backend.api.user.service;

import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    @Override
    public Map<String, Object> checkDuplicate(String type, String value) {
        boolean available = switch (type) {
            case "email" -> isAvailableEmail(value);
            case "nickname" -> isAvailableNickname(value);
            default -> throw new GlobalException(ResultCode.INVALID_INPUT);
        };

        String message = switch (type) {
            case "email" -> available ? "사용 가능한 이메일입니다." : "이미 사용 중인 이메일입니다.";
            case "nickname" -> available ? "사용 가능한 닉네임입니다." : "이미 사용 중인 닉네임입니다.";
            default -> "";
        };

        return Map.of("available", available, "message", message);
    }

    private boolean isAvailableEmail(String email) {
        return !userRepository.existsByEmail(email);
    }

    private boolean isAvailableNickname(String nickname) {
        return !userRepository.existsByNickname(nickname);
    }
}
