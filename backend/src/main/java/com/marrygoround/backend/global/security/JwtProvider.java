package com.marrygoround.backend.global.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Date;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class JwtProvider {

    private final JwtProperties jwtProperties;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtProperties.getSecretKey().getBytes(StandardCharsets.UTF_8));
    }

    private static final String TOKEN_TYPE_CLAIM = "type";
    private static final String ACCESS_TOKEN_TYPE = "ACCESS";
    private static final String REFRESH_TOKEN_TYPE = "REFRESH";

    public String generateAccessToken(UUID userId) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(userId.toString())
                .claim(TOKEN_TYPE_CLAIM, ACCESS_TOKEN_TYPE)
                .issuedAt(new Date(now))
                .expiration(new Date(now + jwtProperties.getAccessExpirationSeconds() * 1000))
                .signWith(getSigningKey())
                .compact();
    }

    public String generateRefreshToken(UUID userId) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(userId.toString())
                .claim(TOKEN_TYPE_CLAIM, REFRESH_TOKEN_TYPE)
                .issuedAt(new Date(now))
                .expiration(new Date(now + jwtProperties.getRefreshExpirationSeconds() * 1000))
                .signWith(getSigningKey())
                .compact();
    }

    // RefreshToken 잔여 만료시간(초) 추출 — 블랙리스트 TTL 설정에 사용
    public long getRemainingExpiration(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        long expiration = claims.getExpiration().getTime();
        long remaining = (expiration - System.currentTimeMillis()) / 1000;
        return Math.max(remaining, 0);
    }

    // 토큰에서 userId 추출 (RefreshToken 갱신 시 AuthService에서 사용)
    public UUID getUserIdFromToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
        return UUID.fromString(claims.getSubject());
    }

    // RefreshToken 검증 후 userId 반환 - type=REFRESH 확인
    public UUID validateRefreshTokenAndGetUserId(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        if (!REFRESH_TOKEN_TYPE.equals(claims.get(TOKEN_TYPE_CLAIM))) {
            throw new JwtException("Not a refresh token");
        }

        return UUID.fromString(claims.getSubject());
    }

    // 필터에서 호출 - AccessToken 검증 후 Authentication 반환 (DB 조회 없음)
    public Authentication getAuthentication(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        if (!ACCESS_TOKEN_TYPE.equals(claims.get(TOKEN_TYPE_CLAIM))) {
            throw new JwtException("Not an access token");
        }

        UUID userId = UUID.fromString(claims.getSubject());
        CustomUserDetails userDetails = new CustomUserDetails(userId);
        return new UsernamePasswordAuthenticationToken(userDetails, null, Collections.emptyList());
    }
}
