// 투표 제출 요청 DTO
package com.marrygoround.backend.api.vote.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.UUID;

@Getter
@NoArgsConstructor
public class VoteSubmitRequestDto {

    @Size(max = 2, message = "투표는 최대 2명까지 가능합니다.")
    private List<UUID> votedUserIds;
}
