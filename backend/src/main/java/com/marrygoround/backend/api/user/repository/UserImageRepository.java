// 유저 이미지 조회 및 관리를 위한 Repository
package com.marrygoround.backend.api.user.repository;

import com.marrygoround.backend.api.user.entity.UserImage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserImageRepository extends JpaRepository<UserImage, UUID> {

    List<UserImage> findByUserIdOrderByDisplayOrderAsc(UUID userId);

    int countByUserId(UUID userId);

    Optional<UserImage> findByUserIdAndIsRepresentativeTrue(UUID userId);
}
