package com.marrygoround.backend.api.session.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

// Redis 에 저장하는 세션 메모 값이다.
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionMemoInfo {

    private String content;
    private LocalDateTime updatedAt;
}
