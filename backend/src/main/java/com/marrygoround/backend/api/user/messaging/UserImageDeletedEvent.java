// 유저 이미지 삭제 완료 후 AI 태그 삭제 요청을 트리거하는 Spring 이벤트
package com.marrygoround.backend.api.user.messaging;

import java.util.UUID;

public record UserImageDeletedEvent(UUID userId, UUID imageId) {
}
