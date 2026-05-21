package com.marrygoround.backend.api.email.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
public class SendVerificationCodeRequestDto {

    @Email
    @NotBlank
    private String email;
}
