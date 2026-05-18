// 투표 마감 시각이 지난 세션의 채팅방을 자동 생성하는 스케줄러
package com.marrygoround.backend.api.chat.scheduler;

import com.marrygoround.backend.api.chat.service.ChatRoomCreationService;
import com.marrygoround.backend.api.session.entity.Session;
import com.marrygoround.backend.api.session.entity.SessionStatus;
import com.marrygoround.backend.api.session.repository.SessionRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ChatRoomScheduler {

    private final SessionRepository sessionRepository;
    private final ChatRoomCreationService chatRoomCreationService;

    @PostConstruct
    public void init() {
        log.info("[ChatRoomScheduler] 빈 초기화 완료");
    }

    /**
     * 1분마다 실행.
     * 투표 마감 시각이 지났고 아직 채팅방 생성이 완료되지 않은 END 세션을 조회해서
     * 상호 투표한 사용자 간 채팅방을 생성한다.
     * 처리 완료된 세션은 chatRoomsCreated = true 로 표시되어 재처리되지 않는다.
     */
    @Scheduled(fixedDelay = 60_000)
    public void createChatRoomsForEndedSessions() {
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));

        // 투표 마감이 지났고 채팅방 생성이 안 된 END 세션 조회
        List<Session> sessions = sessionRepository
                .findByStatusAndVoteClosedAtLessThanEqualAndChatRoomsCreatedFalse(SessionStatus.END, now);

        if (sessions.isEmpty()) {
            return;
        }

        for (Session session : sessions) {
            try {
                chatRoomCreationService.createMatchedRooms(session.getId());
                log.info("[ChatRoomScheduler] 채팅방 생성 완료: sessionId={}", session.getId());
            } catch (Exception e) {
                log.error("[ChatRoomScheduler] 채팅방 생성 실패: sessionId={}, error={}", session.getId(), e.getMessage());
            }
        }
    }
}
