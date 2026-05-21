// 유저 이미지 업로드/삭제 서비스 구현체
package com.marrygoround.backend.api.user.service;

import com.marrygoround.backend.api.user.dto.response.UserImageResponseDto;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.entity.UserImage;
import com.marrygoround.backend.api.user.messaging.ImageTagSource;
import com.marrygoround.backend.api.user.messaging.UserImageDeletedEvent;
import com.marrygoround.backend.api.user.messaging.UserImagesSavedEvent;
import com.marrygoround.backend.api.user.repository.UserImageRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import com.marrygoround.backend.global.s3.S3UploadResult;
import com.marrygoround.backend.global.s3.S3Uploader;
import lombok.RequiredArgsConstructor;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserImageServiceImpl implements UserImageService {

    private static final int MAX_IMAGE_COUNT = 10;
    private static final String S3_FOLDER = "users/images";

    private final UserImageRepository userImageRepository;
    private final S3Uploader s3Uploader;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    @Transactional
    public List<UserImageResponseDto> upload(User user, List<MultipartFile> files, ImageTagSource source) {
        int currentCount = userImageRepository.countByUserId(user.getId());
        if (currentCount + files.size() > MAX_IMAGE_COUNT) {
            throw new GlobalException(ResultCode.IMAGE_COUNT_EXCEEDED);
        }

        List<UserImageResponseDto> results = new ArrayList<>();
        List<UserImage> savedImages = new ArrayList<>();
        for (MultipartFile file : files) {
            S3UploadResult result = s3Uploader.upload(file, S3_FOLDER);
            UserImage image = UserImage.builder()
                    .user(user)
                    .imageUrl(result.getUrl())
                    .displayOrder(currentCount + results.size() + 1)
                    .isRepresentative(currentCount == 0 && results.isEmpty())
                    .build();

            UserImage savedImage = userImageRepository.save(image);
            savedImages.add(savedImage);
            results.add(UserImageResponseDto.from(savedImage));
        }

        if (!savedImages.isEmpty()) {
            eventPublisher.publishEvent(new UserImagesSavedEvent(
                    user.getId(),
                    savedImages.stream().map(UserImagesSavedEvent.SavedImage::from).toList(),
                    source
            ));
        }
        return results;
    }

    @Override
    @Transactional
    public void delete(User user, UUID imageId) {
        UserImage image = userImageRepository.findById(imageId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

        if (!image.getUser().getId().equals(user.getId())) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }

        s3Uploader.delete(extractKey(image.getImageUrl()));
        userImageRepository.delete(image);
        eventPublisher.publishEvent(new UserImageDeletedEvent(user.getId(), image.getId()));

        if (image.getIsRepresentative()) {
            userImageRepository.findByUserIdOrderByDisplayOrderAsc(user.getId())
                    .stream()
                    .findFirst()
                    .ifPresent(UserImage::markAsRepresentative);
        }
    }

    @Override
    @Transactional
    public UserImageResponseDto setRepresentative(User user, UUID imageId) {
        UserImage image = userImageRepository.findById(imageId)
                .orElseThrow(() -> new GlobalException(ResultCode.USER_NOT_FOUND));

        if (!image.getUser().getId().equals(user.getId())) {
            throw new GlobalException(ResultCode.UNAUTHORIZED_ACCESS);
        }

        userImageRepository.findByUserIdAndIsRepresentativeTrue(user.getId())
                .ifPresent(UserImage::unmarkRepresentative);

        image.markAsRepresentative();
        return UserImageResponseDto.from(image);
    }

    @Override
    public List<UserImageResponseDto> getImages(UUID userId) {
        return userImageRepository.findByUserIdOrderByDisplayOrderAsc(userId)
                .stream()
                .map(UserImageResponseDto::from)
                .toList();
    }

    private String extractKey(String imageUrl) {
        return imageUrl.substring(imageUrl.indexOf(".amazonaws.com/") + ".amazonaws.com/".length());
    }
}
