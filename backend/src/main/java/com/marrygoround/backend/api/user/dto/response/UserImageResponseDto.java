// 유저 프로필 이미지 응답 DTO
package com.marrygoround.backend.api.user.dto.response;

import com.marrygoround.backend.api.user.entity.UserImage;
import lombok.Builder;
import lombok.Getter;

import java.util.UUID;

@Getter
@Builder
public class UserImageResponseDto {

    private UUID id;
    private String imageUrl;
    private Integer displayOrder;
    private Boolean isRepresentative;

    public static UserImageResponseDto from(UserImage image) {
        return UserImageResponseDto.builder()
                .id(image.getId())
                .imageUrl(image.getImageUrl())
                .displayOrder(image.getDisplayOrder())
                .isRepresentative(image.getIsRepresentative())
                .build();
    }
}
