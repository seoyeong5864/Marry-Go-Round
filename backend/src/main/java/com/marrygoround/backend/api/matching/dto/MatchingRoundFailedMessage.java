// AI 서버에서 수신하는 매칭 실패 메시지 DTO — 영구 오류 시 전원 UNMATCHED 처리 트리거
package com.marrygoround.backend.api.matching.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class MatchingRoundFailedMessage {

    @JsonProperty("session_participants_id")
    private String sessionParticipantsId;

    @JsonProperty("application_slot")
    private String applicationSlot;

    @JsonProperty("error_code")
    private String errorCode;

    @JsonProperty("message")
    private String message;
}
