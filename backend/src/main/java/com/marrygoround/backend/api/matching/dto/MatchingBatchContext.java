// AI 매칭 요청 시 Redis에 임시 저장하는 배치 컨텍스트 — 응답 수신 시 pool·날짜 복원에 사용
package com.marrygoround.backend.api.matching.dto;

public record MatchingBatchContext(String pool, String scheduledDate) {
}
