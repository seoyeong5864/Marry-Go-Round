package com.marrygoround.backend.api.auth.service;

import com.marrygoround.backend.api.auth.dto.request.SignInRequestDto;
import com.marrygoround.backend.api.auth.dto.request.SignupRequestDto;
import com.marrygoround.backend.api.auth.dto.response.SignInResponseDto;
import com.marrygoround.backend.api.auth.dto.response.TokenRefreshResponseDto;
import io.jsonwebtoken.JwtException;
import com.marrygoround.backend.api.auth.refresh.BlacklistedToken;
import com.marrygoround.backend.api.auth.refresh.BlacklistedTokenRepository;
import com.marrygoround.backend.api.auth.refresh.RefreshToken;
import com.marrygoround.backend.api.auth.refresh.RefreshTokenRepository;
import com.marrygoround.backend.api.email.repository.EmailVerifiedRepository;
import com.marrygoround.backend.api.identity.repository.IdentityVerifiedRepository;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.messaging.ImageTagSource;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.api.user.service.UserImageService;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.JwtProperties;
import com.marrygoround.backend.global.security.JwtProvider;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;
    private final JwtProperties jwtProperties;
    private final RefreshTokenRepository refreshTokenRepository;
    private final BlacklistedTokenRepository blacklistedTokenRepository;
    private final EmailVerifiedRepository emailVerifiedRepository;
    private final IdentityVerifiedRepository identityVerifiedRepository;
    private final UserImageService userImageService;

    @Value("${cookie.secure}")
    private boolean cookieSecure;

    @Override
    @Transactional
    public void register(SignupRequestDto request, List<MultipartFile> images) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new GlobalException(ResultCode.EMAIL_ALREADY_EXISTS);
        }
        if (userRepository.existsByNickname(request.getNickname())) {
            throw new GlobalException(ResultCode.NICKNAME_ALREADY_EXISTS);
        }
        if (!emailVerifiedRepository.existsById(request.getEmail())) {
            throw new GlobalException(ResultCode.EMAIL_NOT_VERIFIED);
        }
        if (!identityVerifiedRepository.existsById(request.getEmail())) {
            throw new GlobalException(ResultCode.IDENTITY_NOT_VERIFIED);
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .nickname(request.getNickname())
                .name(request.getName())
                .birth(request.getBirth())
                .gender(request.getGender())
                .availableTime(request.getAvailableTime())
                .build();

        userRepository.save(user);
        userImageService.upload(user, images, ImageTagSource.SIGNUP);
        emailVerifiedRepository.deleteById(request.getEmail());
    }

    @Override
    public SignInResponseDto signIn(SignInRequestDto request, HttpServletResponse response) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new GlobalException(ResultCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new GlobalException(ResultCode.INVALID_CREDENTIALS);
        }

        String accessToken = jwtProvider.generateAccessToken(user.getId());
        String refreshToken = jwtProvider.generateRefreshToken(user.getId());

        refreshTokenRepository.save(RefreshToken.builder()
                .userId(user.getId().toString())
                .token(refreshToken)
                .ttl(jwtProperties.getRefreshExpirationSeconds())
                .build());

        Cookie cookie = new Cookie("refreshToken", refreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge((int) jwtProperties.getRefreshExpirationSeconds());
        response.addCookie(cookie);

        return SignInResponseDto.builder()
                .userId(user.getId())
                .accessToken(accessToken)
                .build();
    }

    @Override
    public void signOut(UUID userId, HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = extractRefreshTokenFromCookie(request);

        if (refreshToken == null) {
            throw new GlobalException(ResultCode.TOKEN_MISSING);
        }

        refreshTokenRepository.deleteById(userId.toString());

        long remaining = jwtProvider.getRemainingExpiration(refreshToken);
        if (remaining > 0) {
            blacklistedTokenRepository.save(BlacklistedToken.builder()
                    .token(refreshToken)
                    .ttl(remaining)
                    .build());
        }

        Cookie cookie = new Cookie("refreshToken", null);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    @Override
    public TokenRefreshResponseDto refresh(HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = extractRefreshTokenFromCookie(request);

        if (refreshToken == null) {
            throw new GlobalException(ResultCode.TOKEN_MISSING);
        }

        if (blacklistedTokenRepository.existsById(refreshToken)) {
            throw new GlobalException(ResultCode.TOKEN_INVALID);
        }

        UUID userId;
        try {
            userId = jwtProvider.validateRefreshTokenAndGetUserId(refreshToken);
        } catch (JwtException e) {
            throw new GlobalException(ResultCode.TOKEN_INVALID);
        }

        RefreshToken stored = refreshTokenRepository.findById(userId.toString())
                .orElseThrow(() -> new GlobalException(ResultCode.TOKEN_INVALID));

        if (!stored.getToken().equals(refreshToken)) {
            throw new GlobalException(ResultCode.TOKEN_INVALID);
        }

        String newAccessToken = jwtProvider.generateAccessToken(userId);
        String newRefreshToken = jwtProvider.generateRefreshToken(userId);

        blacklistedTokenRepository.save(BlacklistedToken.builder()
                .token(refreshToken)
                .ttl(jwtProvider.getRemainingExpiration(refreshToken))
                .build());

        refreshTokenRepository.save(RefreshToken.builder()
                .userId(userId.toString())
                .token(newRefreshToken)
                .ttl(jwtProperties.getRefreshExpirationSeconds())
                .build());

        Cookie cookie = new Cookie("refreshToken", newRefreshToken);
        cookie.setHttpOnly(true);
        cookie.setSecure(cookieSecure);
        cookie.setPath("/");
        cookie.setMaxAge((int) jwtProperties.getRefreshExpirationSeconds());
        response.addCookie(cookie);

        return TokenRefreshResponseDto.builder()
                .accessToken(newAccessToken)
                .build();
    }

    private String extractRefreshTokenFromCookie(HttpServletRequest request) {
        if (request.getCookies() == null) return null;
        return Arrays.stream(request.getCookies())
                .filter(c -> "refreshToken".equals(c.getName()))
                .map(Cookie::getValue)
                .findFirst()
                .orElse(null);
    }
}
