package com.marrygoround.backend.global.security;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.Collections;
import java.util.UUID;

@Getter
public class CustomUserDetails implements UserDetails {

    private final UUID userId;
    private final String username;
    private final String password;

    // JWT 필터에서 토큰 기반으로 생성 시 사용 (DB 조회 없음)
    public CustomUserDetails(UUID userId) {
        this.userId = userId;
        this.username = null;
        this.password = null;
    }

    // 로그인 인증 시 DB 조회 후 생성 시 사용
    public CustomUserDetails(UUID userId, String email, String password) {
        this.userId = userId;
        this.username = email;
        this.password = password;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return Collections.emptyList();
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public String getUsername() {
        return username != null ? username : userId.toString();
    }
}
