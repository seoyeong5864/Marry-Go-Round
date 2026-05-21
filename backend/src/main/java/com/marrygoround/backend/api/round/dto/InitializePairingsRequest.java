package com.marrygoround.backend.api.round.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class InitializePairingsRequest {

    @NotEmpty(message = "남성 참여자 목록은 비어 있을 수 없습니다.")
    private List<String> maleUserIds;

    @NotEmpty(message = "여성 참여자 목록은 비어 있을 수 없습니다.")
    private List<String> femaleUserIds;

    @NotNull
    @Min(value = 1, message = "라운드는 최소 1회 이상이어야 합니다.")
    private int totalRounds;
}
