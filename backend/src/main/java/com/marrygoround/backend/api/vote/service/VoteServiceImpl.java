// 투표 서비스 구현체
package com.marrygoround.backend.api.vote.service;

import com.marrygoround.backend.api.session.dto.SessionMemoInfo;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.repository.SessionMemoRedisRepository;
import com.marrygoround.backend.api.session.repository.SessionParticipantRepository;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.repository.UserImageRepository;
import com.marrygoround.backend.api.user.repository.UserRepository;
import com.marrygoround.backend.api.vote.dto.request.VoteSubmitRequestDto;
import com.marrygoround.backend.api.vote.dto.response.VoteDataResponseDto;
import com.marrygoround.backend.api.vote.dto.response.VoteParticipantDto;
import com.marrygoround.backend.api.vote.entity.Vote;
import com.marrygoround.backend.api.vote.repository.VoteRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class VoteServiceImpl implements VoteService {

    private final SessionRepository sessionRepository;
    private final SessionParticipantRepository participantRepository;
    private final UserRepository userRepository;
    private final UserImageRepository userImageRepository;
    private final SessionMemoRedisRepository sessionMemoRedisRepository;
    private final VoteRepository voteRepository;

    @Override
    public VoteDataResponseDto getVoteData(UUID sessionId, UUID userId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        LocalDateTime now = LocalDateTime.now();
        if (!session.isVoteOpenAt(now)) {
            throw new GlobalException(ResultCode.VOTE_NOT_AVAILABLE);
        }

        participantRepository.findBySessionIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        User currentUser = userRepository.findById(userId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

        List<UUID> otherUserIds = participantRepository.findBySessionId(sessionId).stream()
                .map(p -> p.getUserId())
                .filter(id -> !id.equals(userId))
                .toList();

        List<VoteParticipantDto> participants = userRepository.findAllById(otherUserIds).stream()
                .filter(u -> u.getGender() != currentUser.getGender())
                .map(u -> VoteParticipantDto.builder()
                        .userId(u.getId())
                        .nickname(u.getNickname())
                        .representativeImage(
                                userImageRepository.findByUserIdAndIsRepresentativeTrue(u.getId())
                                        .map(img -> img.getImageUrl())
                                        .orElse(null)
                        )
                        .build())
                .toList();

        String memo = sessionMemoRedisRepository.find(sessionId, userId)
                .map(SessionMemoInfo::getContent)
                .orElse(null);

        return VoteDataResponseDto.builder()
                .participants(participants)
                .memo(memo)
                .voteDeadline(session.getVoteDeadlineAt())
                .build();
    }

    @Override
    @Transactional
    public void submitVote(UUID sessionId, UUID userId, VoteSubmitRequestDto request) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        if (!session.isVoteOpenAt(LocalDateTime.now())) {
            throw new GlobalException(ResultCode.VOTE_NOT_AVAILABLE);
        }

        participantRepository.findBySessionIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_ENTRY_NOT_ALLOWED));

        if (voteRepository.existsBySessionIdAndFromUserId(sessionId, userId)) {
            throw new GlobalException(ResultCode.VOTE_ALREADY_SUBMITTED);
        }

        List<UUID> votedUserIds = request.getVotedUserIds();
        if (votedUserIds == null || votedUserIds.isEmpty()) {
            return;
        }

        List<Vote> votes = votedUserIds.stream()
                .map(toUserId -> (Vote) Vote.builder()
                        .sessionId(sessionId)
                        .fromUserId(userId)
                        .toUserId(toUserId)
                        .build())
                .toList();

        voteRepository.saveAll(votes);
    }
}
