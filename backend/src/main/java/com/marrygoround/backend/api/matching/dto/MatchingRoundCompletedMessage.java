// AI 서버에서 수신하는 매칭 완료 메시지 DTO — 8명씩 묶인 그룹 목록과 미매칭 사용자 목록을 포함
package com.marrygoround.backend.api.matching.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class MatchingRoundCompletedMessage {

    @JsonProperty("session_participants_id")
    private String sessionParticipantsId;

    @JsonProperty("application_slot")
    private String applicationSlot;

    @JsonProperty("groups")
    private List<GroupInfo> groups;

    @JsonProperty("unmatched_user_ids")
    private List<String> unmatchedUserIds;

    @JsonProperty("elapsed_ms")
    private long elapsedMs;

    @Getter
    @NoArgsConstructor
    public static class GroupInfo {

        @JsonProperty("group_index")
        private int groupIndex;

        @JsonProperty("user_ids")
        private List<String> userIds;
    }
}
