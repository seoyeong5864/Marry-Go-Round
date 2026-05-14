// AccessToken 재발급 응답 DTO
package com.marrygoround.backend.api.auth.dto.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class TokenRefreshResponseDto {

    private String accessToken;

    @Builder.Default
    private String tokenType = "Bearer";
}
