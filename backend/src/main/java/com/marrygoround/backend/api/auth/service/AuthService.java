package com.marrygoround.backend.api.auth.service;

import com.marrygoround.backend.api.auth.dto.request.SignInRequestDto;
import com.marrygoround.backend.api.auth.dto.request.SignupRequestDto;
import com.marrygoround.backend.api.auth.dto.response.SignInResponseDto;
import com.marrygoround.backend.api.auth.dto.response.TokenRefreshResponseDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.util.UUID;

public interface AuthService {

    void register(SignupRequestDto request);

    SignInResponseDto signIn(SignInRequestDto request, HttpServletResponse response);

    void signOut(UUID userId, HttpServletRequest request, HttpServletResponse response);

    TokenRefreshResponseDto refresh(HttpServletRequest request, HttpServletResponse response);
}
