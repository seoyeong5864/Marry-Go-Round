package com.marrygoround.backend.api.email.entity;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;

@Getter
@Builder
@RedisHash("email_verification")
public class EmailVerification {

    @Id
    private String email;       // Redis key: "email_verification:{email}"

    private String code;        // 6자리 인증코드

    @TimeToLive
    private long ttl;           // 만료시간 (초)
}
