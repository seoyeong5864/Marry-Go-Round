// 유저 이미지 업로드/삭제 서비스 인터페이스
package com.marrygoround.backend.api.user.service;

import com.marrygoround.backend.api.user.dto.response.UserImageResponseDto;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.messaging.ImageTagSource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;


public interface UserImageService {

    List<UserImageResponseDto> upload(User user, List<MultipartFile> files, ImageTagSource source);

    void delete(User user, UUID imageId);

    UserImageResponseDto setRepresentative(User user, UUID imageId);

    List<UserImageResponseDto> getImages(UUID userId);
}
