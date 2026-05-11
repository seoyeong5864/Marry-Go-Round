package com.marrygoround.backend.api.auth.refresh;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;

@Getter
@Builder
@RedisHash("refresh_token")
public class RefreshToken {

    @Id
    private String userId;      // UUID string — Redis key: "refresh_token:{userId}"

    private String token;

    @TimeToLive
    private long ttl;           // application.yml의 refresh-expiration-seconds 값 주입
}
