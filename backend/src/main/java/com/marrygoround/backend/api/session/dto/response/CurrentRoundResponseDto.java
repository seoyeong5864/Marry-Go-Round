package com.marrygoround.backend.api.session.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "현재 라운드 정보 응답")
public class CurrentRoundResponseDto {

    @Schema(description = "현재 라운드 번호 (READY/END 상태에서는 0)", example = "2")
    private int currentRound;

    @Schema(description = "총 라운드 수", example = "4")
    private int totalRounds;

    @Schema(description = "라운드 진행 상태 (READY: 대기, IN_PROGRESS: 진행 중, END: 종료)", example = "IN_PROGRESS")
    private String roundStatus;

    @Schema(description = "남은 시간(초). READY: 세션 시작까지, IN_PROGRESS: 현재 라운드 종료까지", example = "423")
    private long remainSeconds;

    @Schema(description = "상대방 유저 ID (IN_PROGRESS 상태일 때만 반환, 페어링 정보가 없으면 null)", example = "550e8400-e29b-41d4-a716-446655440000")
    private String opponentUserId;
}
