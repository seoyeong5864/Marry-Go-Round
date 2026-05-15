// 배치 마감 시 AI 서버로 매칭 요청 메시지를 RabbitMQ에 발행하는 퍼블리셔
package com.marrygoround.backend.api.matching.publisher;

import com.marrygoround.backend.api.matching.dto.MatchingRoundRequestedMessage;
import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.session.entity.SessionParticipant;
import com.marrygoround.backend.api.user.entity.Gender;
import com.marrygoround.backend.global.config.RabbitMQConfig;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.AmqpException;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class MatchingRequestPublisher {

    private final RabbitTemplate rabbitTemplate;

    public void publish(String batchId, Pool pool, LocalDate scheduledDate,
                        List<SessionParticipant> applicants, Map<UUID, Gender> genderMap) {
        List<MatchingRoundRequestedMessage.ApplicantInfo> applicantInfos = applicants.stream()
                .map(p -> MatchingRoundRequestedMessage.ApplicantInfo.builder()
                        .userId(p.getUserId().toString())
                        .sex(genderMap.getOrDefault(p.getUserId(), Gender.MALE).name())
                        .build())
                .toList();

        MatchingRoundRequestedMessage message = MatchingRoundRequestedMessage.builder()
                .event("MATCHING_ROUND_REQUESTED")
                .occurredAt(OffsetDateTime.now(ZoneId.of("Asia/Seoul")).toString())
                .sessionParticipantsId(batchId)
                .applicationSlot(pool.name())
                .applicants(applicantInfos)
                .build();

        try {
            rabbitTemplate.convertAndSend(RabbitMQConfig.EXCHANGE, RabbitMQConfig.ROUTING_KEY_REQUESTED, message);
            log.info("[Matching] 매칭 요청 발행 완료: batchId={}, pool={}, date={}, applicants={}",
                    batchId, pool, scheduledDate, applicants.size());
        } catch (AmqpException e) {
            log.error("[Matching] 매칭 요청 발행 실패: batchId={}", batchId, e);
            throw new GlobalException(ResultCode.MATCHING_PUBLISH_FAILED);
        }
    }
}
