package com.marrygoround.backend.api.email.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
public class VerifyCodeRequestDto {

    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String code;
}
