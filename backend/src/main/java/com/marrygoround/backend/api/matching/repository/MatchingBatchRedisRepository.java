// 매칭 배치 컨텍스트(pool·날짜)를 Redis에 TTL 24시간으로 임시 저장·조회·삭제하는 레포지토리
package com.marrygoround.backend.api.matching.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marrygoround.backend.api.matching.dto.MatchingBatchContext;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Slf4j
@Repository
@RequiredArgsConstructor
public class MatchingBatchRedisRepository {

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String KEY_PREFIX = "matching:batch:";
    private static final long TTL_HOURS = 24;

    public void save(String batchId, Pool pool, LocalDate scheduledDate) {
        String key = KEY_PREFIX + batchId;
        MatchingBatchContext context = new MatchingBatchContext(pool.name(), scheduledDate.toString());
        try {
            String value = objectMapper.writeValueAsString(context);
            redisTemplate.opsForValue().set(key, value, TTL_HOURS, TimeUnit.HOURS);
            log.debug("[Matching] 배치 컨텍스트 저장: batchId={}, pool={}, date={}", batchId, pool, scheduledDate);
        } catch (JsonProcessingException e) {
            log.error("[Matching] 배치 컨텍스트 저장 실패: batchId={}", batchId, e);
            throw new GlobalException(ResultCode.MATCHING_PUBLISH_FAILED);
        }
    }

    public Optional<MatchingBatchContext> find(String batchId) {
        String key = KEY_PREFIX + batchId;
        String value = redisTemplate.opsForValue().get(key);

        if (value == null) {
            log.warn("[Matching] 배치 컨텍스트 없음: batchId={}", batchId);
            return Optional.empty();
        }

        try {
            return Optional.of(objectMapper.readValue(value, MatchingBatchContext.class));
        } catch (JsonProcessingException e) {
            log.error("[Matching] 배치 컨텍스트 역직렬화 실패: batchId={}", batchId, e);
            return Optional.empty();
        }
    }

    public void delete(String batchId) {
        redisTemplate.delete(KEY_PREFIX + batchId);
        log.debug("[Matching] 배치 컨텍스트 삭제: batchId={}", batchId);
    }
}
