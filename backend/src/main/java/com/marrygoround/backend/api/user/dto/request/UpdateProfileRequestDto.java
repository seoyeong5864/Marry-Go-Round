// 프로필 수정 요청 DTO - 변경된 필드만 포함
package com.marrygoround.backend.api.user.dto.request;

import com.marrygoround.backend.api.user.entity.AvailableTime;
import com.marrygoround.backend.api.user.entity.Drinking;
import com.marrygoround.backend.api.user.entity.Religion;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class UpdateProfileRequestDto {

    private String nickname;
    private AvailableTime availableTime;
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
    private String university;
}
