package com.marrygoround.backend.api.session.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marrygoround.backend.api.session.dto.SessionMemoInfo;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@Slf4j
@Repository
@RequiredArgsConstructor
public class SessionMemoRedisRepository {

    private static final String KEY_PREFIX = "session:memo";

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    // 세션별 사용자 메모를 TTL 과 함께 Redis 에 저장한다.
    public void save(UUID sessionId, UUID userId, SessionMemoInfo memoInfo, Duration ttl) {
        String key = buildKey(sessionId, userId);
        long ttlSeconds = Math.max(1L, ttl.toSeconds());

        try {
            String value = objectMapper.writeValueAsString(memoInfo);
            redisTemplate.opsForValue().set(key, value, ttlSeconds, TimeUnit.SECONDS);
            log.debug("[SessionMemo] 메모 저장 완료: key={}, ttlSeconds={}", key, ttlSeconds);
        } catch (JsonProcessingException e) {
            log.error("[SessionMemo] 메모 저장 실패: key={}", key, e);
            throw new GlobalException(ResultCode.SESSION_MEMO_REDIS_FAILED);
        }
    }

    // 세션별 사용자 메모를 조회한다.
    public Optional<SessionMemoInfo> find(UUID sessionId, UUID userId) {
        String key = buildKey(sessionId, userId);
        String value = redisTemplate.opsForValue().get(key);

        if (value == null) {
            return Optional.empty();
        }

        try {
            return Optional.of(objectMapper.readValue(value, SessionMemoInfo.class));
        } catch (JsonProcessingException e) {
            log.error("[SessionMemo] 메모 조회 실패: key={}", key, e);
            throw new GlobalException(ResultCode.SESSION_MEMO_REDIS_FAILED);
        }
    }

    // 빈 메모로 정리할 때 Redis 값을 삭제한다.
    public void delete(UUID sessionId, UUID userId) {
        String key = buildKey(sessionId, userId);
        redisTemplate.delete(key);
        log.debug("[SessionMemo] 메모 삭제 완료: key={}", key);
    }

    private String buildKey(UUID sessionId, UUID userId) {
        return String.format("%s:%s:%s", KEY_PREFIX, sessionId, userId);
    }
}
