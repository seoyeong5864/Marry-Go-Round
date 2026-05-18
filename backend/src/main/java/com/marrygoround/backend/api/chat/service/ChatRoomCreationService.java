// 투표 매칭 기반 채팅방 생성 서비스 인터페이스
package com.marrygoround.backend.api.chat.service;

import java.util.UUID;

public interface ChatRoomCreationService {
    void createMatchedRooms(UUID sessionId);

    // 테스트용 - 직접 채팅방 생성
    UUID createRoom(UUID sessionId, UUID userAId, UUID userBId);
}
