package com.marrygoround.backend.api.test.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Builder
public class TestSetupResponseDto {

    private UUID sessionId;
    private int roundDurationMin;
    private int totalRounds;
    private LocalDateTime scheduledAt;
    private List<ParticipantInfo> participants;

    @Getter
    @Builder
    public static class ParticipantInfo {
        private UUID userId;
        private String email;
        private String gender;
        private String accessToken;
    }
}
