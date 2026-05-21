package com.marrygoround.backend.api.session.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@Schema(description = "세션 메모 작성/수정 요청")
public class SessionMemoUpsertRequestDto {

    @Size(max = 10000, message = "메모는 10,000자 이하로 작성해야 합니다.")
    @Schema(description = "세션 메모 내용. 빈 문자열을 보내면 기존 메모를 비운다.", example = "대화할 때 취미 이야기가 잘 통했다.")
    private String content;
}
