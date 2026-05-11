package com.marrygoround.backend.api.auth.refresh;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;

@Getter
@Builder
@RedisHash("blacklisted_token")
public class BlacklistedToken {

    @Id
    private String token;   // RefreshToken 값 — Redis key: "blacklisted_token:{token}"

    @TimeToLive
    private long ttl;       // RefreshToken 잔여 만료시간
}
