package com.marrygoround.backend.api.session.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Builder
@Schema(description = "세션 메모 조회/수정 응답")
public class SessionMemoResponseDto {

    @Schema(description = "세션 ID", example = "550e8400-e29b-41d4-a716-446655440000")
    private UUID sessionId;

    @Schema(description = "저장된 메모 내용. 아직 작성하지 않았으면 빈 문자열", example = "대화할 때 취미 이야기가 잘 통했다.")
    private String content;

    @Schema(description = "마지막 수정 시각. 아직 작성하지 않았으면 null", example = "2026-05-14T22:15:00")
    private LocalDateTime updatedAt;

    @Schema(description = "메모가 Redis 에서 완전히 사라지는 시각", example = "2026-05-15T01:00:00")
    private LocalDateTime expiresAt;
}
