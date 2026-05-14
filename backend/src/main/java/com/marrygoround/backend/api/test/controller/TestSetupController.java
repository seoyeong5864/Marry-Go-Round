package com.marrygoround.backend.api.test.controller;

import com.marrygoround.backend.api.test.dto.TestSetupResponseDto;
import com.marrygoround.backend.api.test.service.TestSetupService;
import com.marrygoround.backend.global.response.CommonResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "test-setup-controller")
@Profile("local")
@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestSetupController {

    private final TestSetupService testSetupService;

    @Operation(
            summary = "[테스트] 신청자 8명으로 즉시 세션 시작",
            description = """
                    local 환경에서만 사용하는 테스트 API입니다.

                    테스트 순서:
                    1. 테스트할 사용자 8명이 먼저 `POST /api/sessions/apply`를 호출합니다.
                    2. 그 다음 이 API를 1번 호출합니다.
                    3. 현재 `APPLIED` 상태이면서 `session_id`가 없는 신청자 중 신청순 8명을 골라 바로 세션을 만듭니다.
                    4. 선택된 8명에게 같은 `session_id`를 부여하고, Redis 라운드 정보를 생성한 뒤 즉시 소개팅을 시작합니다.
                    5. 응답으로 받은 `sessionId`와 `accessToken`으로 실제 운영 API를 테스트합니다.

                    이후 확인할 운영 API:
                    - `GET /api/sessions/{sessionId}/timer`
                    - `GET /api/sessions/{sessionId}/rounds/current`
                    - `GET /api/sessions/{sessionId}/entry-token`

                    주의:
                    - 이 API는 weekday/weekend, 수요일/토요일, 5시/7시 배치 로직을 모두 건너뜁니다.
                    - 현재 신청된 사용자 중 앞의 8명을 바로 사용하므로, 테스트 전에 불필요한 신청 데이터가 없도록 맞추는 편이 안전합니다.
                    - 라운드 페어링은 기존 운영 코드 그대로 생성되므로, 실제 1:1 라운드 테스트를 하려면 결과적으로 4:4 구성이 맞아야 합니다.
                    """
    )
    @PostMapping("/session/setup")
    public ResponseEntity<CommonResponse<TestSetupResponseDto>> setup(
            @Parameter(description = "테스트 라운드 진행 시간(분)", example = "1")
            @RequestParam(defaultValue = "1") int roundDurationMin,
            @Parameter(description = "테스트 총 라운드 수", example = "4")
            @RequestParam(defaultValue = "4") int totalRounds
    ) {
        return ResponseEntity.ok(CommonResponse.success(testSetupService.setup(roundDurationMin, totalRounds)));
    }
}
