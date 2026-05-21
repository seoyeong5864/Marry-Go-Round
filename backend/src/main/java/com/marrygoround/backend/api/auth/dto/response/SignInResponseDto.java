package com.marrygoround.backend.api.auth.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class SignInResponseDto {

    private UUID userId;
    private String accessToken;

    @Builder.Default
    private String tokenType = "Bearer";
}
