package com.marrygoround.backend.api.round.service;

import com.marrygoround.backend.api.round.dto.InitializePairingsRequest;
import com.marrygoround.backend.api.round.dto.RoundPairingInfo;
import com.marrygoround.backend.api.round.dto.SessionEntryTokenResponse;
import com.marrygoround.backend.api.round.repository.RoundPairingRedisRepository;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.repository.SessionCheckInRedisRepository;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.user.entity.Gender;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.global.config.OpenViduTokenNormalizer;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import io.openvidu.java.client.Connection;
import io.openvidu.java.client.ConnectionProperties;
import io.openvidu.java.client.ConnectionType;
import io.openvidu.java.client.OpenVidu;
import io.openvidu.java.client.OpenViduHttpException;
import io.openvidu.java.client.OpenViduJavaClientException;
import io.openvidu.java.client.OpenViduRole;
import io.openvidu.java.client.SessionProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoundPairingService {

    private final OpenVidu openVidu;
    private final OpenViduTokenNormalizer openViduTokenNormalizer;
    private final RoundPairingRedisRepository redisRepository;
    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final SessionCheckInRedisRepository sessionCheckInRedisRepository;
    private final UserRepository userRepository;

    // OpenVidu 세션 로컬 캐시 — 409(이미 존재) 시 전체 세션 스캔을 방지
    private final Map<String, io.openvidu.java.client.Session> openViduSessionCache = new ConcurrentHashMap<>();

    /**
     * 수동 테스트용 라운드 페어링 초기화 
     
     * @param sessionId 소개팅 세션 ID (문자열)
     * @param request   남녀 사용자 ID 목록과 전체 라운드 수를 담은 요청 객체
     */
    public void initializePairings(String sessionId, InitializePairingsRequest request) {
        initializePairings(
                sessionId,
                request.getMaleUserIds(),
                request.getFemaleUserIds(),
                request.getTotalRounds()
        );
    }

    /**
     * 라운드 페어링 초기화 (남녀 ID 목록 직접 지정)
     *
     * 처리 순서:
     *   1. 입력값 유효성 검증 (남녀 수 동일, 중복 ID 없음, 라운드 수 범위)
     *   2. 회전 규칙(round-robin)에 따라 라운드별 1:1 상대를 결정
     *   3. 각 페어에 OpenVidu 세션 ID를 부여하고 Redis에 양방향으로 저장
     *
     * @param sessionId     소개팅 세션 ID (문자열)
     * @param maleUserIds   남성 참가자 UUID 목록 (순서 유지)
     * @param femaleUserIds 여성 참가자 UUID 목록 (순서 유지)
     * @param totalRounds   전체 라운드 수
     * @throws GlobalException 입력값이 유효하지 않은 경우 (INVALID_INPUT)
     */
    public void initializePairings(String sessionId, List<String> maleUserIds, List<String> femaleUserIds, int totalRounds) {
        validatePairingInput(maleUserIds, femaleUserIds, totalRounds);

        for (int round = 1; round <= totalRounds; round++) {
            for (int i = 0; i < maleUserIds.size(); i++) {
                String maleId = maleUserIds.get(i);
                String femaleId = femaleUserIds.get((i + round - 1) % femaleUserIds.size());
                String openViduSessionId = buildRoundSessionId(sessionId, round, i);

                redisRepository.savePairing(sessionId, round, maleId,
                        new RoundPairingInfo(femaleId, openViduSessionId));
                redisRepository.savePairing(sessionId, round, femaleId,
                        new RoundPairingInfo(maleId, openViduSessionId));
            }
        }

        log.info("Round pairings initialized: sessionId={}, rounds={}", sessionId, totalRounds);
    }

    /**
     * 세션 참가자 기반 라운드 페어링 자동 초기화
     *
     * 처리 순서:
     *   1. session_participants에서 해당 세션 참가자 8명을 신청 시각 순으로 정렬하여 조회
     *   2. 참가자 수 및 중복 여부 검증 (반드시 8명, UUID 중복 없음)
     *   3. DB에서 사용자 성별 정보를 조회하여 남녀 각 4명으로 분리
     *   4. 남녀 각 4명 검증 후 initializePairings 호출로 Redis에 페어링 저장
     *
     * @param session 페어링을 초기화할 소개팅 세션 엔티티
     * @throws GlobalException 참가자 수가 8명이 아니거나 중복 UUID가 있는 경우 (INVALID_INPUT)
     * @throws GlobalException 사용자 정보를 DB에서 찾지 못한 경우 (USER_NOT_FOUND)
     * @throws GlobalException 남녀 구성이 각 4명이 아닌 경우 (INVALID_INPUT)
     */
    public void initializePairingsFromParticipants(com.marrygoround.backend.api.session.entity.Session session) {
        List<SessionParticipant> participants = participantRepository.findBySessionId(session.getId()).stream()
                .sorted(Comparator
                        .comparing(SessionParticipant::getAppliedAt)
                        .thenComparing(SessionParticipant::getId))
                .toList();

        if (participants.size() != 8) {
            log.error(
                    "[RoundPairing] 세션 참가자 수가 8명이 아닙니다. sessionId={}, participantCount={}, participantUserIds={}",
                    session.getId(),
                    participants.size(),
                    participants.stream().map(SessionParticipant::getUserId).toList()
            );
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        List<UUID> userIds = participants.stream()
                .map(SessionParticipant::getUserId)
                .distinct()
                .toList();

        if (userIds.size() != 8) {
            log.error(
                    "[RoundPairing] 중복된 참가자 ID가 있습니다. sessionId={}, participantUserIds={}",
                    session.getId(),
                    participants.stream().map(SessionParticipant::getUserId).toList()
            );
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        Map<UUID, User> usersById = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, user -> user));

        if (usersById.size() != 8) {
            log.error(
                    "[RoundPairing] 사용자 정보를 모두 찾지 못했습니다. sessionId={}, requestedUserIds={}, loadedUserIds={}",
                    session.getId(),
                    userIds,
                    usersById.keySet()
            );
            throw new GlobalException(ResultCode.USER_NOT_FOUND);
        }

        // 단일 패스로 남/녀 분리
        Map<Gender, List<String>> byGender = participants.stream()
                .filter(p -> usersById.containsKey(p.getUserId()))
                .collect(Collectors.groupingBy(
                        p -> usersById.get(p.getUserId()).getGender(),
                        Collectors.mapping(p -> p.getUserId().toString(), Collectors.toList())
                ));

        List<String> maleUserIds   = byGender.getOrDefault(Gender.MALE, List.of());
        List<String> femaleUserIds = byGender.getOrDefault(Gender.FEMALE, List.of());

        if (maleUserIds.size() != 4 || femaleUserIds.size() != 4) {
            log.error(
                    "[RoundPairing] 성비가 4:4가 아닙니다. sessionId={}, maleCount={}, femaleCount={}, maleUserIds={}, femaleUserIds={}",
                    session.getId(),
                    maleUserIds.size(),
                    femaleUserIds.size(),
                    maleUserIds,
                    femaleUserIds
            );
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        initializePairings(session.getId().toString(), maleUserIds, femaleUserIds, session.getTotalRounds());
    }

    /**
     * 테스트 세션에서만 사용하는 내부 라운드 초기화 메서드.
     * 운영처럼 AI가 8명을 이미 묶어줬다고 가정하고, 정렬된 8명을 앞 4명/뒤 4명으로 나눠 라운드를 만든다.
     */
    /**
     * 현재 시각 기준 입장 가능한 방(대기방 또는 라운드방)의 토큰 자동 발급
     *
     * 처리 순서:
     *   1. 세션 존재 여부 및 참가자 본인 여부 확인 (비참가자 접근 차단)
     *   2. 현재 시각이 대기방 입장 구간이면 개인 대기방 토큰 발급
     *   3. 라운드 진행 중이면 현재 라운드의 1:1 방 토큰 발급
     *   4. 둘 다 아니면 입장 불가 예외 발생
     *
     * @param sessionId 소개팅 세션 ID
     * @param userId    토큰을 발급받을 사용자 ID
     * @return 방 종류(WAITING/ROUND), OpenVidu 토큰, 라운드 번호, 상대방 ID, 남은 시간(초)을 담은 응답
     * @throws GlobalException 세션이 존재하지 않는 경우 (SESSION_NOT_FOUND)
     * @throws GlobalException 해당 세션의 참가자가 아닌 경우 (SESSION_ENTRY_NOT_ALLOWED)
     * @throws GlobalException 대기방도 라운드방도 아닌 구간에 입장 요청한 경우 (SESSION_ENTRY_NOT_ALLOWED)
     */
    public SessionEntryTokenResponse getActiveEntryToken(UUID sessionId, UUID userId) {
        com.marrygoround.backend.api.session.entity.Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        participantRepository.findBySessionIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        LocalDateTime now = LocalDateTime.now();
        boolean checkedIn = sessionCheckInRedisRepository.isCheckedIn(sessionId, userId);

        // 라운드 진행 구간을 대기방보다 먼저 판별 (라운드 시작 직전·직후 경계에서 WAITING 토큰이 나가는 것 방지)
        if (session.isRoundInProgressAt(now)) {
            boolean withinBuffer = now.isBefore(session.getScheduledAt().plusMinutes(5));
            if (!checkedIn) {
                if (!withinBuffer) {
                    throw new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED);
                }
                markCheckedIn(sessionId, userId, session, now);
            }

            int currentRound = session.calculateCurrentRound(now);
            RoundPairingInfo pairingInfo = getOrInitializePairing(session, currentRound, userId);
            io.openvidu.java.client.Session openViduSession = getOrCreateOpenViduSession(pairingInfo.getOpenViduSessionId());
            String token = createConnectionToken(openViduSession);

            return SessionEntryTokenResponse.builder()
                    .roomType("ROUND")
                    .openViduToken(token)
                    .openViduSessionId(pairingInfo.getOpenViduSessionId())
                    .roundNumber(currentRound)
                    .totalRounds(session.getTotalRounds())
                    .partnerUserId(pairingInfo.getPartnerId())
                    .remainSeconds(session.calculateRemainSeconds(now))
                    .build();
        }

        if (session.isWaitingRoomActiveAt(now)) {
            markCheckedIn(sessionId, userId, session, now);
            String waitingRoomSessionId = buildWaitingRoomSessionId(sessionId.toString(), userId.toString());
            io.openvidu.java.client.Session openViduSession = getOrCreateOpenViduSession(waitingRoomSessionId);
            String token = createConnectionToken(openViduSession);

            return SessionEntryTokenResponse.builder()
                    .roomType("WAITING")
                    .openViduToken(token)
                    .openViduSessionId(waitingRoomSessionId)
                    .roundNumber(0)
                    .totalRounds(session.getTotalRounds())
                    .partnerUserId(null)
                    .remainSeconds(session.calculateRemainSeconds(now))
                    .build();
        }

        throw new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED);
    }

    private void markCheckedIn(UUID sessionId, UUID userId,
                               com.marrygoround.backend.api.session.entity.Session session,
                               LocalDateTime now) {
        Duration ttl = Duration.between(now, session.getMemoExpireAt());
        sessionCheckInRedisRepository.markCheckedIn(sessionId, userId, ttl);
    }

    /**
     * 세션 종료 후 Redis에 저장된 모든 라운드 페어링 데이터 삭제
     *
     * @param sessionId   소개팅 세션 ID (문자열)
     * @param totalRounds 전체 라운드 수
     * @param allUserIds  전체 참가자 UUID 목록 (문자열)
     */
    public void deleteAllPairings(String sessionId, int totalRounds, List<String> allUserIds) {
        redisRepository.deleteAllPairings(sessionId, totalRounds, allUserIds);
        
        // 메모리 누수 방지: 종료된 세션에 대한 로컬 캐시 정리
        for (int round = 1; round <= totalRounds; round++) {
            // 남/녀 쌍이므로 전체 참가자 수의 절반이 방의 개수
            for (int i = 0; i < allUserIds.size() / 2; i++) {
                String openViduSessionId = buildRoundSessionId(sessionId, round, i);
                openViduSessionCache.remove(openViduSessionId);
            }
        }
        for (String userId : allUserIds) {
            String waitingRoomSessionId = buildWaitingRoomSessionId(sessionId, userId);
            openViduSessionCache.remove(waitingRoomSessionId);
        }

        log.info("Deleted all round pairings and cleared session cache: sessionId={}", sessionId);
    }

    /**
     * 라운드 페어링 생성에 필요한 입력값 유효성 검증
     *
     * 검증 항목:
     *   - 남녀 목록이 비어 있지 않아야 함
     *   - 남녀 참가자 수가 동일해야 함
     *   - totalRounds가 1 이상이고 참가자 수 이하여야 함
     *   - 각 목록 내 중복 ID가 없어야 함
     *
     * @param maleUserIds   남성 참가자 UUID 목록
     * @param femaleUserIds 여성 참가자 UUID 목록
     * @param totalRounds   전체 라운드 수
     * @throws GlobalException 유효하지 않은 입력값인 경우 (INVALID_INPUT)
     */
    private void validatePairingInput(List<String> maleUserIds, List<String> femaleUserIds, int totalRounds) {
        if (maleUserIds.isEmpty() || femaleUserIds.isEmpty()) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        if (maleUserIds.size() != femaleUserIds.size()) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        if (totalRounds < 1 || totalRounds > maleUserIds.size()) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }

        validateUniqueIds(maleUserIds);
        validateUniqueIds(femaleUserIds);
    }

    /**
     * 목록 내 중복 사용자 ID 여부 검증
     *
     * @param userIds 중복 여부를 확인할 사용자 ID 목록
     * @throws GlobalException 중복 ID가 존재하는 경우 (INVALID_INPUT)
     */
    private void validateUniqueIds(List<String> userIds) {
        Set<String> unique = new HashSet<>(userIds);
        if (unique.size() != userIds.size()) {
            throw new GlobalException(ResultCode.INVALID_INPUT);
        }
    }

    /**
     * Redis에서 페어링 조회 후 없으면 자동 초기화하여 반환
     *
     * 처리 순서:
     *   1. Redis에서 해당 라운드의 페어링 정보 조회
     *   2. 없으면 세션 참가자 기반으로 전체 페어링을 초기화하고 다시 조회
     *
     * @param session     소개팅 세션 엔티티
     * @param roundNumber 현재 라운드 번호
     * @param userId      조회할 사용자 ID
     * @return 해당 라운드의 페어링 정보 (상대방 ID, OpenVidu 세션 ID)
     * @throws GlobalException 초기화 후에도 페어링이 없는 경우 (ROUND_PAIRING_NOT_FOUND)
     */
    private RoundPairingInfo getOrInitializePairing(
            com.marrygoround.backend.api.session.entity.Session session,
            int roundNumber,
            UUID userId
    ) {
        String sessionId = session.getId().toString();
        String userIdValue = userId.toString();

        return redisRepository.findPairing(sessionId, roundNumber, userIdValue)
                .or(() -> initializeAndFetchPairing(session, roundNumber, userIdValue))
                .orElseThrow(() -> new GlobalException(ResultCode.ROUND_PAIRING_NOT_FOUND));
    }

    /**
     * 세션 참가자 기반으로 페어링을 초기화하고 해당 라운드 정보를 다시 조회
     *
     * @param session     소개팅 세션 엔티티
     * @param roundNumber 조회할 라운드 번호
     * @param userId      조회할 사용자 ID (문자열)
     * @return 초기화 후 조회된 페어링 정보. 존재하지 않으면 empty
     */
    private java.util.Optional<RoundPairingInfo> initializeAndFetchPairing(
            com.marrygoround.backend.api.session.entity.Session session,
            int roundNumber,
            String userId
    ) {
        initializePairingsFromParticipants(session);
        return redisRepository.findPairing(session.getId().toString(), roundNumber, userId);
    }

    /**
     * Redis에서 특정 라운드의 페어링 정보를 필수값으로 조회
     *
     * @param sessionId   소개팅 세션 ID (문자열)
     * @param roundNumber 조회할 라운드 번호
     * @param userId      조회할 사용자 ID (문자열)
     * @return 페어링 정보 (상대방 ID, OpenVidu 세션 ID)
     * @throws GlobalException 페어링 정보가 없는 경우 (ROUND_PAIRING_NOT_FOUND)
     */
    private RoundPairingInfo getRequiredPairing(String sessionId, int roundNumber, String userId) {
        return redisRepository.findPairing(sessionId, roundNumber, userId)
                .orElseThrow(() -> new GlobalException(ResultCode.ROUND_PAIRING_NOT_FOUND));
    }

    /**
     * OpenVidu 세션 조회 또는 신규 생성
     *
     * 처리 순서:
     *   1. 로컬 캐시에서 먼저 조회 — 히트 시 즉시 반환
     *   2. 캐시 미스 시 customSessionId로 OpenVidu 세션 생성 후 캐시에 저장
     *   3. 409(이미 존재)는 서버 재시작 등으로 캐시가 비워진 경우만 발생 — fetch 후 재조회
     *
     * @param openViduSessionId 생성 또는 조회할 OpenVidu 세션 ID
     * @return 사용 가능한 OpenVidu 세션 객체
     * @throws GlobalException OpenVidu 세션을 찾거나 생성할 수 없는 경우 (OPENVIDU_SESSION_NOT_FOUND, OPENVIDU_SESSION_CREATE_FAILED)
     */
    private io.openvidu.java.client.Session getOrCreateOpenViduSession(String openViduSessionId) {
        io.openvidu.java.client.Session cached = openViduSessionCache.get(openViduSessionId);
        if (cached != null) {
            return cached;
        }

        try {
            SessionProperties properties = new SessionProperties.Builder()
                    .customSessionId(openViduSessionId)
                    .build();
            io.openvidu.java.client.Session session = openVidu.createSession(properties);
            openViduSessionCache.put(openViduSessionId, session);
            return session;

        } catch (OpenViduHttpException e) {
            if (e.getStatus() == 409) {
                try {
                    openVidu.fetch();
                    io.openvidu.java.client.Session existing = openVidu.getActiveSessions().stream()
                            .filter(s -> s.getSessionId().equals(openViduSessionId))
                            .findFirst()
                            .orElseThrow(() -> new GlobalException(ResultCode.OPENVIDU_SESSION_NOT_FOUND));
                    openViduSessionCache.put(openViduSessionId, existing);
                    return existing;
                } catch (OpenViduJavaClientException | OpenViduHttpException fetchEx) {
                    logOpenViduFailure("fetch existing OpenVidu session", openViduSessionId, fetchEx);
                    throw new GlobalException(ResultCode.OPENVIDU_SESSION_CREATE_FAILED);
                }
            }

            logOpenViduFailure("create OpenVidu session", openViduSessionId, e);
            throw new GlobalException(ResultCode.OPENVIDU_SESSION_CREATE_FAILED);
        } catch (OpenViduJavaClientException e) {
            logOpenViduFailure("communicate with OpenVidu", openViduSessionId, e);
            throw new GlobalException(ResultCode.OPENVIDU_SESSION_CREATE_FAILED);
        }
    }

    /**
     * OpenVidu 세션에 PUBLISHER 권한의 WebRTC 연결 토큰 발급
     *
     * @param session 토큰을 발급할 OpenVidu 세션 객체
     * @return 발급된 연결 토큰 문자열
     * @throws GlobalException 토큰 발급에 실패한 경우 (OPENVIDU_TOKEN_CREATE_FAILED)
     */
    private String createConnectionToken(io.openvidu.java.client.Session session) {
        try {
            ConnectionProperties connectionProperties = new ConnectionProperties.Builder()
                    .type(ConnectionType.WEBRTC)
                    .role(OpenViduRole.PUBLISHER)
                    .build();
            Connection connection = session.createConnection(connectionProperties);
            return openViduTokenNormalizer.toBrowserToken(connection.getToken());

        } catch (OpenViduHttpException e) {
            if (e.getStatus() == 404) {
                // OpenVidu 서버 재시작으로 세션이 사라진 경우 — 캐시 무효화 후 재생성
                openViduSessionCache.remove(session.getSessionId());
                io.openvidu.java.client.Session newSession = getOrCreateOpenViduSession(session.getSessionId());
                try {
                    ConnectionProperties retryProperties = new ConnectionProperties.Builder()
                            .type(ConnectionType.WEBRTC)
                            .role(OpenViduRole.PUBLISHER)
                            .build();
                    return openViduTokenNormalizer.toBrowserToken(
                            newSession.createConnection(retryProperties).getToken());
                } catch (OpenViduJavaClientException | OpenViduHttpException retryEx) {
                    log.error("Failed to create OpenVidu token after session recreation", retryEx);
                    throw new GlobalException(ResultCode.OPENVIDU_TOKEN_CREATE_FAILED);
                }
            }
            log.error("Failed to create OpenVidu token", e);
            throw new GlobalException(ResultCode.OPENVIDU_TOKEN_CREATE_FAILED);
        } catch (OpenViduJavaClientException e) {
            log.error("Failed to create OpenVidu token", e);
            throw new GlobalException(ResultCode.OPENVIDU_TOKEN_CREATE_FAILED);
        }
    }

    /**
     * 1:1 라운드 방의 OpenVidu 세션 ID 생성
     *
     * 형식: {@code dating-{sessionId}-r{round}-p{pairIndex}}
     *
     * @param sessionId  소개팅 세션 ID
     * @param round      라운드 번호
     * @param pairIndex  페어 인덱스 (0부터 시작)
     * @return 라운드 방의 OpenVidu 세션 ID 문자열
     */
    private String buildRoundSessionId(String sessionId, int round, int pairIndex) {
        return String.format("dating-%s-r%d-p%d", sessionId, round, pairIndex);
    }

    /**
     * 개인 대기방의 OpenVidu 세션 ID 생성
     *
     * 형식: {@code waiting-{sessionId}-{userId}}
     *
     * @param sessionId 소개팅 세션 ID
     * @param userId    대기방에 입장할 사용자 ID
     * @return 대기방의 OpenVidu 세션 ID 문자열
     */
    private String buildWaitingRoomSessionId(String sessionId, String userId) {
        return String.format("waiting-%s-%s", sessionId, userId);
    }

    private void logOpenViduFailure(String action, String openViduSessionId, Exception e) {
        if (e instanceof OpenViduHttpException httpEx) {
            log.error(
                    "Failed to {}: sessionId={}, httpStatus={}, message={}. "
                            + "401이면 OPENVIDU_SECRET 불일치, SSL(35)이면 OPENVIDU_URL을 http://openvidu:443(배포)로 확인",
                    action,
                    openViduSessionId,
                    httpEx.getStatus(),
                    httpEx.getMessage(),
                    e);
            return;
        }
        log.error(
                "Failed to {}: sessionId={}, message={}. OPENVIDU_URL·openvidu 컨테이너(docker ps) 확인",
                action,
                openViduSessionId,
                e.getMessage(),
                e);
    }
}
