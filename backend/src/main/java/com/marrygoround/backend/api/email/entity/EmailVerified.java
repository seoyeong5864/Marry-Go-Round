package com.marrygoround.backend.api.email.entity;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;

@Getter
@Builder
@RedisHash("email_verified")
public class EmailVerified {

    @Id
    private String email;   // Redis key: "email_verified:{email}"

    @TimeToLive
    private long ttl;       // 인증 완료 상태 유지시간 (30분)
}
