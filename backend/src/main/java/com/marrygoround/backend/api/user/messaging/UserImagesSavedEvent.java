// 유저 이미지 저장 완료 후 AI 태그 분석 요청을 트리거하는 Spring 이벤트
package com.marrygoround.backend.api.user.messaging;

import com.marrygoround.backend.api.user.entity.UserImage;

import java.util.List;
import java.util.UUID;

public record UserImagesSavedEvent(
        UUID userId,
        List<SavedImage> images,
        ImageTagSource source
) {

    public UserImagesSavedEvent {
        images = List.copyOf(images);
    }

    public record SavedImage(UUID imageId, String imageUrl) {
        public static SavedImage from(UserImage image) {
            return new SavedImage(image.getId(), image.getImageUrl());
        }
    }
}
