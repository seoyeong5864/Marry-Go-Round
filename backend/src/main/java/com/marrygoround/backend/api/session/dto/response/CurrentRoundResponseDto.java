package com.marrygoround.backend.api.session.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "현재 라운드 상태 응답")
public class CurrentRoundResponseDto {

    @Schema(description = "현재 라운드 번호. 라운드 진행 전이면 0 반환", example = "2")
    private int currentRound;

    @Schema(description = "전체 라운드 수", example = "4")
    private int totalRounds;

    @Schema(description = "세션 표시 상태. READY(시작 전) / WAITING(대기방) / IN_PROGRESS(라운드 진행 중) / END(종료)", example = "IN_PROGRESS")
    private String roundStatus;

    @Schema(description = "남은 시간(초). 시작 전이면 시작까지, 진행 중이면 현재 라운드 종료까지", example = "423")
    private long remainSeconds;

    @Schema(description = "현재 라운드 상대방 UUID. 1:1 라운드 진행 중이 아니면 null", example = "550e8400-e29b-41d4-a716-446655440000")
    private String opponentUserId;

    @Schema(description = "현재 어떤 방이든 입장 가능한지 여부 (대기방 또는 라운드방)", example = "true")
    private boolean entryAllowed;

    @Schema(description = "현재 입장 가능한 방 종류. NONE(입장 불가) / WAITING(개인 대기방) / ROUND(화상 채팅방)", example = "ROUND")
    private String roomType;
}
