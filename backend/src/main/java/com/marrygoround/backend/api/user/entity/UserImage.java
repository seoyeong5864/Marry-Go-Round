// 유저 프로필 이미지 정보를 저장하는 엔티티
package com.marrygoround.backend.api.user.entity;

import com.marrygoround.backend.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "user_images")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@SuperBuilder
public class UserImage extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "image_url", nullable = false, length = 512)
    private String imageUrl;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    @Column(name = "is_representative", nullable = false)
    private Boolean isRepresentative;

    public void markAsRepresentative() {
        this.isRepresentative = true;
    }

    public void unmarkRepresentative() {
        this.isRepresentative = false;
    }
}
