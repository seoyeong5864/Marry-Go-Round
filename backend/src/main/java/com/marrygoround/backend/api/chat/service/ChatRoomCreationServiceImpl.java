// 투표 매칭 기반 채팅방 생성 서비스 구현체
package com.marrygoround.backend.api.chat.service;

import com.marrygoround.backend.api.chat.entity.ChatRoom;
import com.marrygoround.backend.api.chat.repository.ChatRoomRepository;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import com.marrygoround.backend.api.vote.entity.Vote;
import com.marrygoround.backend.api.vote.repository.VoteRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ChatRoomCreationServiceImpl implements ChatRoomCreationService {

    private final SessionRepository sessionRepository;
    private final VoteRepository voteRepository;
    private final ChatRoomRepository chatRoomRepository;

    @Override
    @Transactional
    public void createMatchedRooms(UUID sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new GlobalException(ResultCode.SESSION_NOT_FOUND));

        // 상호 투표한 쌍 조회 (fromUserId < toUserId 조건으로 중복 쌍 제거)
        List<Vote> mutualVotes = voteRepository.findMutualVotesBySessionId(sessionId);

        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));

        for (Vote vote : mutualVotes) {
            UUID userAId = vote.getFromUserId();
            UUID userBId = vote.getToUserId();

            // 이미 채팅방이 존재하면 중복 생성 방지
            if (chatRoomRepository.existsBySessionIdAndUserAIdAndUserBId(sessionId, userAId, userBId)) {
                continue;
            }

            chatRoomRepository.save(ChatRoom.builder()
                    .sessionId(sessionId)
                    .userAId(userAId)
                    .userBId(userBId)
                    .lastActivityAt(now)
                    .build());
        }

        // 매칭 쌍이 없어도 처리 완료로 표시해야 스케줄러가 계속 재조회하지 않음
        session.markChatRoomsCreated();
    }

    // 테스트용 - sessionId, userAId, userBId를 직접 지정해서 채팅방 생성
    @Override
    @Transactional
    public UUID createRoom(UUID sessionId, UUID userAId, UUID userBId) {
        if (chatRoomRepository.existsBySessionIdAndUserAIdAndUserBId(sessionId, userAId, userBId)) {
            throw new GlobalException(ResultCode.CHAT_ROOM_ALREADY_EXISTS);
        }
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));
        ChatRoom chatRoom = chatRoomRepository.save(ChatRoom.builder()
                .sessionId(sessionId)
                .userAId(userAId)
                .userBId(userBId)
                .lastActivityAt(now)
                .build());
        return chatRoom.getId();
    }
}
