// 신고로 인해 라운드에서 강제 퇴장된 사용자의 Redis 상태 저장소
package com.marrygoround.backend.api.report.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.UUID;

@Repository
@RequiredArgsConstructor
public class ReportKickRedisRepository {

    private final RedisTemplate<String, String> redisTemplate;

    private static final String KEY_PREFIX = "report:kicked";

    public void kick(UUID sessionId, UUID userId, int roundNumber, Duration ttl) {
        String key = buildKey(sessionId, roundNumber, userId);
        redisTemplate.opsForValue().set(key, "1", ttl);
    }

    public boolean isKicked(UUID sessionId, int roundNumber, UUID userId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(buildKey(sessionId, roundNumber, userId)));
    }

    private String buildKey(UUID sessionId, int roundNumber, UUID userId) {
        return String.format("%s:%s:%d:%s", KEY_PREFIX, sessionId, roundNumber, userId);
    }
}
