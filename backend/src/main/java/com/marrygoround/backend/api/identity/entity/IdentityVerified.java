// 신분증 OCR 인증 완료 상태를 Redis에 저장하는 엔티티
package com.marrygoround.backend.api.identity.entity;

import lombok.Builder;
import lombok.Getter;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;

@Getter
@Builder
@RedisHash("identity_verified")
public class IdentityVerified {

    @Id
    private String email;

    @TimeToLive
    private long ttl;
}
