// 투표 화면 데이터 조회 응답 DTO
package com.marrygoround.backend.api.vote.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class VoteDataResponseDto {

    private List<VoteParticipantDto> participants;
    private String memo;
    private LocalDateTime voteDeadline;
}
