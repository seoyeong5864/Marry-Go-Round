// AI 서버로 발행하는 매칭 요청 메시지 DTO (matching.round.requested 라우팅 키)
package com.marrygoround.backend.api.matching.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class MatchingRoundRequestedMessage {

    @JsonProperty("event")
    private String event;

    @JsonProperty("occurred_at")
    private String occurredAt;

    @JsonProperty("session_participants_id")
    private String sessionParticipantsId;

    @JsonProperty("application_slot")
    private String applicationSlot;

    @JsonProperty("applicants")
    private List<ApplicantInfo> applicants;

    @Getter
    @Builder
    public static class ApplicantInfo {

        @JsonProperty("user_id")
        private String userId;

        @JsonProperty("sex")
        private String sex;
    }
}
