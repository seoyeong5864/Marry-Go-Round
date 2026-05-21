// 로컬 환경 전용 테스트 컨트롤러 — AI 매칭 배치 트리거 및 세션 즉시 시작 API 제공
package com.marrygoround.backend.api.test.controller;

import com.marrygoround.backend.api.session.entity.Pool;
import com.marrygoround.backend.api.test.dto.TestSetupResponseDto;
import com.marrygoround.backend.api.test.service.TestSetupService;
import com.marrygoround.backend.global.response.CommonResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Tag(name = "test-setup-controller")
@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestSetupController {

    private final TestSetupService testSetupService;

    @Operation(
            summary = "[테스트] AI 매칭 배치 즉시 실행",
            description = """
                    local 환경에서만 사용하는 테스트 API입니다.

                    현재 `APPLIED` 상태인 신청자들을 대상으로 AI 매칭 요청을 RabbitMQ에 즉시 발행합니다.
                    실제 화/금 배치 스케줄과 동일한 코드(`processBatch`)를 실행합니다.

                    테스트 순서:
                    1. 테스트할 사용자 8명이 `POST /api/sessions/apply`를 각자 호출합니다.
                    2. 이 API를 호출합니다. → RabbitMQ `matching.round.requested` 발행
                    3. AI 서버가 응답하면 `MatchingResultConsumer`가 세션을 생성합니다. (READY 상태)
                    4. 생성된 `sessionId`를 확인하고 `POST /api/test/session/setup`으로 즉시 시작합니다.

                    주의:
                    - pool과 date는 실제 신청자들의 pool/scheduledDate와 일치해야 합니다.
                    - RabbitMQ Management UI(http://localhost:15672)에서 메시지 발행 여부를 확인할 수 있습니다.
                    """
    )
    @PostMapping("/matching/trigger")
    public ResponseEntity<CommonResponse<Void>> triggerBatch(
            @Parameter(description = "매칭 풀 (WEEKDAY 또는 WEEKEND)", example = "WEEKDAY")
            @RequestParam String pool,
            @Parameter(description = "소개팅 예정 날짜", example = "2026-05-21")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        testSetupService.triggerBatch(Pool.valueOf(pool.toUpperCase()), date);
        return ResponseEntity.ok(CommonResponse.success(null));
    }

    @Operation(
            summary = "[테스트] READY 세션 즉시 시작",
            description = """
                    local 환경에서만 사용하는 테스트 API입니다.

                    `POST /api/test/matching/trigger` → AI 응답으로 생성된 READY 세션을 즉시 시작합니다.
                    실제 스케줄러가 `scheduledAt` 도달을 기다리지 않고 바로 PROGRESS 상태로 전환합니다.

                    테스트 순서:
                    1. `POST /api/test/matching/trigger`로 배치를 실행합니다.
                    2. AI 응답 후 세션이 생성되면 sessionId를 확인합니다.
                    3. 이 API를 호출하면 세션이 즉시 시작되고 참가자별 accessToken을 반환합니다.
                    4. 응답의 accessToken으로 아래 API를 테스트합니다:
                       - `GET /api/sessions/{sessionId}/timer`
                       - `GET /api/sessions/{sessionId}/rounds/current`
                       - `GET /api/sessions/{sessionId}/entry-token`
                    5. ov-test.html에서 화상 카메라 연동을 직접 테스트합니다.

                    주의:
                    - sessionId는 READY 상태인 세션이어야 합니다.
                    - roundDurationSec과 totalRounds는 AI가 생성한 기본값(600초/4라운드)을 덮어씁니다.
                    """
    )
    @PostMapping("/session/setup")
    public ResponseEntity<CommonResponse<TestSetupResponseDto>> setup(
            @Parameter(description = "시작할 세션 ID", required = true)
            @RequestParam UUID sessionId,
            @Parameter(description = "테스트 라운드 진행 시간(초)", example = "30")
            @RequestParam(defaultValue = "30") int roundDurationSec,
            @Parameter(description = "테스트 총 라운드 수", example = "4")
            @RequestParam(defaultValue = "4") int totalRounds,
            @Parameter(description = "대기방 오픈 시각 (ISO 8601, 미입력 시 즉시 오픈)", example = "2026-05-19T15:30:00")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime scheduledAt,
            @Parameter(description = "대기방 지속 시간(초) — 이 시간 후 1회차 라운드가 시작됩니다", example = "10")
            @RequestParam(defaultValue = "10") int waitingRoomSeconds,
            @Parameter(description = "라운드 사이 대기 시간(초)", example = "10")
            @RequestParam(defaultValue = "10") int interRoundBreakSeconds
    ) {
        return ResponseEntity.ok(CommonResponse.success(
                testSetupService.setup(sessionId, roundDurationSec, totalRounds, scheduledAt, waitingRoomSeconds, interRoundBreakSeconds)
        ));
    }

    @Operation(
            summary = "[테스트] 투표 마감 시각 즉시 설정",
            description = """
                    local 환경에서만 사용하는 테스트 API입니다.

                    세션이 END 상태일 때 투표 마감 시각을 현재 시점 기준으로 재설정합니다.
                    설정된 시각이 지나면 투표가 불가능해지며, `GET /api/sessions/my`의 voteClosedAt에도 반영됩니다.

                    테스트 순서:
                    1. `POST /api/test/session/setup`으로 세션을 시작합니다.
                    2. 모든 라운드가 끝나면 세션이 END 상태가 됩니다.
                    3. 이 API를 호출하면 투표 마감 시각이 지금으로부터 voteDurationMinutes 분 후로 설정됩니다.
                    4. 해당 시간이 지나면 투표 API 호출 시 VOTE_NOT_AVAILABLE 에러가 반환됩니다.
                    """
    )
    @PostMapping("/session/vote-setup")
    public ResponseEntity<CommonResponse<Void>> voteSetup(
            @Parameter(description = "투표를 설정할 세션 ID", required = true)
            @RequestParam UUID sessionId,
            @Parameter(description = "지금부터 투표 가능한 시간(분)", example = "2")
            @RequestParam(defaultValue = "2") int voteDurationMinutes
    ) {
        testSetupService.setupVote(sessionId, voteDurationMinutes);
        return ResponseEntity.ok(CommonResponse.success(null));
    }
}
