// 세션별 참여자 체크인 여부를 Redis에 저장하는 레포지토리
package com.marrygoround.backend.api.session.repository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Slf4j
@Repository
@RequiredArgsConstructor
public class SessionCheckInRedisRepository {

    private static final String KEY_PREFIX = "session:checkin";

    private final RedisTemplate<String, String> redisTemplate;

    public void markCheckedIn(UUID sessionId, UUID userId, Duration ttl) {
        String key = buildKey(sessionId, userId);
        long ttlSeconds = Math.max(1L, ttl.toSeconds());
        redisTemplate.opsForValue().set(key, "1", ttlSeconds, TimeUnit.SECONDS);
        log.debug("[CheckIn] 체크인 기록: key={}", key);
    }

    public boolean isCheckedIn(UUID sessionId, UUID userId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(buildKey(sessionId, userId)));
    }

    private String buildKey(UUID sessionId, UUID userId) {
        return String.format("%s:%s:%s", KEY_PREFIX, sessionId, userId);
    }
}
