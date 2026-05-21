package com.marrygoround.backend.api.round.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SessionEntryTokenResponse {

    private String roomType;
    private String openViduToken;
    private String openViduSessionId;
    private int roundNumber;
    private int totalRounds;
    private String partnerUserId;
    private long remainSeconds;
}
