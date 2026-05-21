package com.marrygoround.backend.api.round.repository;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.marrygoround.backend.api.round.dto.RoundPairingInfo;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Slf4j
@Repository
@RequiredArgsConstructor
public class RoundPairingRedisRepository {

    private final RedisTemplate<String, String> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String KEY_PREFIX = "round";

    private static final long TTL_HOURS = 3;

    /**
     * 특정 세션의 특정 라운드에서 특정 사용자의 페어링 정보를 Redis에 저장
     * @param sessionId   소개팅 세션 ID
     * @param roundNumber 라운드 번호 (1부터 시작)
     * @param userId      사용자 ID
     * @param info        저장할 페어링 정보 (상대방 ID + OpenVidu 세션 ID)
     */
    public void savePairing(String sessionId, int roundNumber, String userId, RoundPairingInfo info) {
        String key = buildKey(sessionId, roundNumber, userId);
        try {
            String value = objectMapper.writeValueAsString(info);
            redisTemplate.opsForValue().set(key, value, TTL_HOURS, TimeUnit.HOURS);
            log.debug("라운드 페어링 저장 완료: key={}", key);
        } catch (JsonProcessingException e) {
            log.error("라운드 페어링 직렬화 실패: key={}", key, e);
            throw new GlobalException(ResultCode.ROUND_PAIRING_SAVE_FAILED);
        }
    }

    /**
     * 특정 세션의 특정 라운드에서 특정 사용자의 페어링 정보를 조회
     * @param sessionId   소개팅 세션 ID
     * @param roundNumber 라운드 번호 (1부터 시작)
     * @param userId      사용자 ID
     * @return 페어링 정보 Optional (없으면 Optional.empty())
     */
    public Optional<RoundPairingInfo> findPairing(String sessionId, int roundNumber, String userId) {
        String key = buildKey(sessionId, roundNumber, userId);
        String value = redisTemplate.opsForValue().get(key);

        if (value == null) {
            log.debug("라운드 페어링 없음: key={}", key);
            return Optional.empty();
        }

        try {
            return Optional.of(objectMapper.readValue(value, RoundPairingInfo.class));
        } catch (JsonProcessingException e) {
            log.error("라운드 페어링 역직렬화 실패: key={}", key, e);
            return Optional.empty();
        }
    }

    /**
     * 세션 종료 시 Redis에서 삭제
     * @param sessionId   소개팅 세션 ID
     * @param totalRounds 총 라운드 수
     * @param allUserIds  세션에 참여한 모든 사용자 ID 목록
     */
    public void deleteAllPairings(String sessionId, int totalRounds, List<String> allUserIds) {
        for (int round = 1; round <= totalRounds; round++) {
            for (String userId : allUserIds) {
                redisTemplate.delete(buildKey(sessionId, round, userId));
            }
        }
        log.info("세션 라운드 페어링 전체 삭제 완료: sessionId={}, totalRounds={}", sessionId, totalRounds);
    }

    /**
     * Redis 키 생성
     *
     * 형식: round:{sessionId}:{roundNumber}:{userId}
     * 예시: round:f47ac10b-58cc-4372-a567-0e02b2c3d479:2:a1b2c3d4-e5f6-7890-abcd-ef1234567890
     * @param sessionId   소개팅 세션 ID
     * @param roundNumber 라운드 번호
     * @param userId      사용자 ID
     * @return Redis 키 문자열
     */
    private String buildKey(String sessionId, int roundNumber, String userId) {
        return String.format("%s:%s:%d:%s", KEY_PREFIX, sessionId, roundNumber, userId);
    }
}
