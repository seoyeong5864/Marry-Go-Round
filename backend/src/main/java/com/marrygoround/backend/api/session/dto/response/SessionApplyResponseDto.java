package com.marrygoround.backend.api.session.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
@Schema(description = "소개팅 신청 응답")
public class SessionApplyResponseDto {

    @Schema(description = "생성된 신청 ID (session_participants.id)", example = "550e8400-e29b-41d4-a716-446655440000")
    private UUID participationId;

    @Schema(description = "배정된 풀. WEEKDAY(수요일) 또는 WEEKEND(토요일)", example = "WEEKEND")
    private String pool;

    @Schema(description = "소개팅 예정 날짜", example = "2026-05-17")
    private LocalDate scheduledDate;

    @Schema(description = "취소 가능 마감일시. AI 배치 처리 전날 23:59까지만 취소 가능", example = "2026-05-14T23:59:00")
    private LocalDateTime deadline;

    @Schema(description = "신청 상태. 신청 직후는 항상 APPLIED", example = "APPLIED")
    private String status;

    @Schema(description = "안내 문구", example = "소개팅 참여 신청이 완료되었습니다. 배치 결과는 알림으로 안내드립니다.")
    private String message;
}
