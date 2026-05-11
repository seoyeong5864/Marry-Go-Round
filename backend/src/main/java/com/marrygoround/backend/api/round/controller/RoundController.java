package com.marrygoround.backend.api.round.controller;

import com.marrygoround.backend.api.round.dto.InitializePairingsRequest;
import com.marrygoround.backend.api.round.dto.RoundTokenResponse;
import com.marrygoround.backend.api.round.dto.SessionEntryTokenResponse;
import com.marrygoround.backend.api.round.service.RoundPairingService;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.CommonResponse;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.security.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
public class RoundController {

    private final RoundPairingService roundPairingService;

    @PostMapping("/{sessionId}/rounds/initialize")
    public ResponseEntity<CommonResponse<Void>> initializePairings(
            @PathVariable String sessionId,
            @Valid @RequestBody InitializePairingsRequest request
    ) {
        roundPairingService.initializePairings(sessionId, request);
        return ResponseEntity.ok(CommonResponse.success(null));
    }

    @GetMapping("/{sessionId}/rounds/token")
    public ResponseEntity<CommonResponse<RoundTokenResponse>> getRoundToken(
            @PathVariable String sessionId,
            @RequestParam int roundNumber,
            @RequestParam String userId
    ) {
        RoundTokenResponse response = roundPairingService.getCurrentRoundToken(sessionId, roundNumber, userId);
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    @GetMapping("/{sessionId}/entry-token")
    public ResponseEntity<CommonResponse<SessionEntryTokenResponse>> getEntryToken(
            @PathVariable UUID sessionId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        SessionEntryTokenResponse response = roundPairingService.getActiveEntryToken(
                sessionId,
                requireUserId(userDetails)
        );
        return ResponseEntity.ok(CommonResponse.success(response));
    }

    @DeleteMapping("/{sessionId}/rounds")
    public ResponseEntity<CommonResponse<Void>> deleteRoundPairings(
            @PathVariable String sessionId,
            @RequestParam int totalRounds,
            @RequestParam List<String> userIds
    ) {
        roundPairingService.deleteAllPairings(sessionId, totalRounds, userIds);
        return ResponseEntity.ok(CommonResponse.success(null));
    }

    private UUID requireUserId(CustomUserDetails userDetails) {
        if (userDetails == null) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }
        return userDetails.getUserId();
    }
}
