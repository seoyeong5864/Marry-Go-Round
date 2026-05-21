// AI 서버에서 수신한 매칭 결과로 세션을 생성하고 참가자 상태를 업데이트하는 RabbitMQ 컨슈머
package com.marrygoround.backend.api.matching.consumer;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.marrygoround.backend.api.matching.dto.MatchingBatchContext;
import com.marrygoround.backend.api.matching.dto.MatchingRoundCompletedMessage;
import com.marrygoround.backend.api.matching.dto.MatchingRoundFailedMessage;
import com.marrygoround.backend.api.matching.repository.MatchingBatchRedisRepository;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.session.entity.SessionParticipantStatus;
import com.marrygoround.backend.api.session.entity.SessionSlot;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.global.config.RabbitMQConfig;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.core.Message;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Component
@RequiredArgsConstructor
public class MatchingResultConsumer {

    private final MatchingBatchRedisRepository batchRedisRepository;
    private final SessionParticipantRepository participantRepository;
    private final SessionRepository sessionRepository;
    private final PlatformTransactionManager transactionManager;
    private final ObjectMapper objectMapper;

    @RabbitListener(queues = RabbitMQConfig.RESULT_QUEUE)
    public void handle(Message message,
                       @Header("amqp_receivedRoutingKey") String routingKey) {
        try {
            String payload = new String(message.getBody());
            if (RabbitMQConfig.ROUTING_KEY_COMPLETED.equals(routingKey)) {
                MatchingRoundCompletedMessage msg = objectMapper.readValue(payload, MatchingRoundCompletedMessage.class);
                handleCompleted(msg);
            } else if (RabbitMQConfig.ROUTING_KEY_FAILED.equals(routingKey)) {
                MatchingRoundFailedMessage msg = objectMapper.readValue(payload, MatchingRoundFailedMessage.class);
                handleFailed(msg);
            } else {
                log.warn("[Matching] 알 수 없는 라우팅 키: {}", routingKey);
            }
        } catch (Exception e) {
            log.error("[Matching] 메시지 처리 중 오류: routingKey={}", routingKey, e);
            throw new RuntimeException(e); // DLQ로 라우팅
        }
    }

    private void handleCompleted(MatchingRoundCompletedMessage message) {
        String batchId = message.getSessionParticipantsId();
        log.info("[Matching] 매칭 완료 수신: batchId={}, groups={}, unmatched={}",
                batchId, message.getGroups().size(), message.getUnmatchedUserIds().size());

        MatchingBatchContext context = batchRedisRepository.find(batchId)
                .orElseThrow(() -> {
                    log.error("[Matching] 배치 컨텍스트 없음: batchId={}", batchId);
                    return new GlobalException(ResultCode.MATCHING_BATCH_CONTEXT_NOT_FOUND);
                });

        Pool pool = Pool.valueOf(context.pool());
        LocalDate scheduledDate = LocalDate.parse(context.scheduledDate());

        new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
            List<SessionParticipant> applicants = participantRepository.findByPoolAndScheduledDateAndStatus(
                    pool, scheduledDate, SessionParticipantStatus.APPLIED
            );

            Map<UUID, SessionParticipant> participantMap = applicants.stream()
                    .collect(Collectors.toMap(SessionParticipant::getUserId, p -> p));

            Set<UUID> matchedIds = new HashSet<>();
            SessionSlot[] slots = SessionSlot.values();
            int slotIndex = 0;

            for (MatchingRoundCompletedMessage.GroupInfo group : message.getGroups()) {
                SessionSlot slot = slots[slotIndex % slots.length];
                slotIndex++;

                Session session = Session.builder()
                        .totalRounds(4)
                        .roundDurationSec(600)
                        .status(SessionStatus.READY)
                        .scheduledAt(slot.toScheduledAt(scheduledDate))
                        .build();

                Session saved = sessionRepository.save(session);
                log.info("[Matching] 세션 생성: sessionId={}, slot={}", saved.getId(), slot);

                for (String userIdStr : group.getUserIds()) {
                    UUID userId = UUID.fromString(userIdStr);
                    matchedIds.add(userId);
                    SessionParticipant participant = participantMap.get(userId);
                    if (participant != null) {
                        participant.assignSession(saved.getId());
                    } else {
                        log.warn("[Matching] 참가자 없음 — DB에 없거나 이미 처리됨: userId={}", userIdStr);
                    }
                }
            }

            for (String userIdStr : message.getUnmatchedUserIds()) {
                UUID userId = UUID.fromString(userIdStr);
                SessionParticipant participant = participantMap.get(userId);
                if (participant != null) {
                    participant.markUnmatched();
                }
            }

            // AI가 누락한 참가자도 UNMATCHED 처리
            applicants.stream()
                    .filter(p -> !matchedIds.contains(p.getUserId())
                            && !message.getUnmatchedUserIds().contains(p.getUserId().toString()))
                    .forEach(p -> {
                        log.warn("[Matching] AI 응답에서 누락된 참가자 UNMATCHED 처리: userId={}", p.getUserId());
                        p.markUnmatched();
                    });

            log.info("[Matching] 배치 처리 완료: batchId={}, matched={}, unmatched={}",
                    batchId, matchedIds.size(), applicants.size() - matchedIds.size());
        });

        batchRedisRepository.delete(batchId);
    }

    private void handleFailed(MatchingRoundFailedMessage message) {
        String batchId = message.getSessionParticipantsId();
        log.error("[Matching] 매칭 실패 수신: batchId={}, errorCode={}, message={}",
                batchId, message.getErrorCode(), message.getMessage());

        batchRedisRepository.find(batchId).ifPresent(context -> {
            Pool pool = Pool.valueOf(context.pool());
            LocalDate scheduledDate = LocalDate.parse(context.scheduledDate());

            new TransactionTemplate(transactionManager).executeWithoutResult(status -> {
                List<SessionParticipant> applicants = participantRepository.findByPoolAndScheduledDateAndStatus(
                        pool, scheduledDate, SessionParticipantStatus.APPLIED
                );
                applicants.forEach(SessionParticipant::markUnmatched);
                log.info("[Matching] 실패로 인한 전원 UNMATCHED 처리: batchId={}, count={}", batchId, applicants.size());
            });

            batchRedisRepository.delete(batchId);
        });
    }
}
