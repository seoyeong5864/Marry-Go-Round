// 상대방 프로필 조회 응답 DTO
package com.marrygoround.backend.api.user.dto.response;

import com.marrygoround.backend.api.user.entity.Drinking;
import com.marrygoround.backend.api.user.entity.Gender;
import com.marrygoround.backend.api.user.entity.Religion;
import com.marrygoround.backend.api.user.entity.User;
import com.marrygoround.backend.api.user.entity.UserImage;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Getter
@Builder
public class PartnerProfileResponseDto {

    private String nickname;
    private Integer age;
    private Gender gender;
    private String mbti;
    private List<String> preferredRegions;
    private String bio;
    private Integer height;
    private Integer weight;
    private Drinking drinking;
    private Boolean smoking;
    private Religion religion;
    private String company;
    private String jobCategory;
    private Boolean employmentVerified;
    private List<UserImageResponseDto> images;

    public static PartnerProfileResponseDto of(User user, List<UserImage> images) {
        List<String> regions = Stream.of(
                user.getPreferredRegion1(),
                user.getPreferredRegion2(),
                user.getPreferredRegion3()
        ).filter(r -> r != null && !r.isBlank()).collect(Collectors.toList());

        int age = Period.between(user.getBirth(), LocalDate.now()).getYears();

        return PartnerProfileResponseDto.builder()
                .nickname(user.getNickname())
                .age(age)
                .gender(user.getGender())
                .mbti(user.getMbti())
                .preferredRegions(regions)
                .bio(user.getBio())
                .height(user.getHeight())
                .weight(user.getWeight())
                .drinking(user.getDrinking())
                .smoking(user.getSmoking())
                .religion(user.getReligion())
                .company(user.getCompany())
                .jobCategory(user.getJobCategory())
                .employmentVerified(user.getEmploymentVerified())
                .images(images.stream().map(UserImageResponseDto::from).collect(Collectors.toList()))
                .build();
    }
}
