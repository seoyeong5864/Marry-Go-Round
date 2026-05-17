// 투표 관련 비즈니스 로직 인터페이스
package com.marrygoround.backend.api.vote.service;

import com.marrygoround.backend.api.vote.dto.request.VoteSubmitRequestDto;
import com.marrygoround.backend.api.vote.dto.response.VoteDataResponseDto;

import java.util.UUID;

public interface VoteService {

    VoteDataResponseDto getVoteData(UUID sessionId, UUID userId);

    void submitVote(UUID sessionId, UUID userId, VoteSubmitRequestDto request);
}
