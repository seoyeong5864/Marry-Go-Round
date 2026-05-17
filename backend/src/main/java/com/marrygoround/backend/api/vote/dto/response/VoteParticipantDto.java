// 투표 화면에 표시될 상대 참가자 정보 DTO
package com.marrygoround.backend.api.vote.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class VoteParticipantDto {

    private UUID userId;
    private String nickname;
    private String representativeImage;
}
