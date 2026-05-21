package com.marrygoround.backend.global.security;

import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    // 로그인 시 이메일로 유저 조회 (Spring Security 인증 과정에서 호출)
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));
        return new CustomUserDetails(user.getId(), user.getEmail(), user.getPassword());
    }
}
