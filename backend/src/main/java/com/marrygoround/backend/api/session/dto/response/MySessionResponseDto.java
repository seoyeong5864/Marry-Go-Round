// 내 소개팅 신청 현황 조회 응답 DTO
package com.marrygoround.backend.api.session.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
@Schema(description = "내 소개팅 신청 현황")
public class MySessionResponseDto {

    @Schema(description = "신청 ID", example = "550e8400-e29b-41d4-a716-446655440000")
    private UUID participationId;

    @Schema(description = "신청 상태. APPLIED | MATCHED | UNMATCHED | ATTENDED | CANCELLED | null(신청 없음)", example = "APPLIED")
    private String status;

    @Schema(description = "배정된 풀. WEEKDAY | WEEKEND", example = "WEEKEND")
    private String pool;

    @Schema(description = "소개팅 예정 날짜 (YYYY-MM-DD)", example = "2025-05-17")
    private String scheduledDate;

    @Schema(description = "소개팅 예정 시각 (HH:mm). MATCHED 이후 확정, 이전엔 null", example = "17:00")
    private String scheduledTime;

    @Schema(description = "배정된 세션 ID. MATCHED 이후 확정, 이전엔 null")
    private UUID sessionId;

    @Schema(description = "취소 가능 마감일시. APPLIED 상태에서만 노출, 이후엔 null", example = "2025-05-14T23:59:00")
    private String deadline;

    @Schema(description = "대기방 입장 가능 여부. 소개팅 시작 10분 전부터 true", example = "false")
    private Boolean canEnterWaiting;

    @Schema(description = "라운드 진행 중 여부. MATCHED 상태에서 라운드 진행 시 true", example = "false")
    private Boolean isRoundInProgress;

    @Schema(description = "대기방 최초 진입 여부. 대기방에 한 번이라도 들어간 적 있으면 true", example = "false")
    private Boolean isCheckedIn;

    @Schema(description = "투표 완료 여부. ATTENDED 상태에서 이미 투표한 경우 true", example = "false")
    private Boolean hasVoted;

    @Schema(description = "투표 마감 시각. ATTENDED 상태에서만 노출", example = "2025-05-17T18:00:00")
    private String voteClosedAt;
}
