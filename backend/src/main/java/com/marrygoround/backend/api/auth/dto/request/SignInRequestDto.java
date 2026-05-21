package com.marrygoround.backend.api.auth.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;

@Getter
public class SignInRequestDto {

    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String password;
}
