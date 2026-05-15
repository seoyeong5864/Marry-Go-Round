// 신분증 OCR 인증 서비스 구현체
package com.marrygoround.backend.api.identity.service;

import com.marrygoround.backend.api.identity.dto.IdentityVerifyResultDto;
import com.marrygoround.backend.api.identity.dto.OcrResponseDto;
import com.marrygoround.backend.api.identity.entity.IdentityVerified;
import com.marrygoround.backend.api.identity.repository.IdentityVerifiedRepository;
import com.marrygoround.backend.global.exception.GlobalException;
import com.marrygoround.backend.global.response.ResultCode;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

@Service
@RequiredArgsConstructor
public class IdentityVerificationServiceImpl implements IdentityVerificationService {

    private static final long VERIFIED_TTL_SECONDS = 1800L;

    private final IdentityVerifiedRepository identityVerifiedRepository;
    private final RestTemplate restTemplate;

    @Value("${ai.server.base-url}")
    private String aiServerBaseUrl;

    @Override
    public IdentityVerifyResultDto verify(String email, String name, String birth, String gender, MultipartFile idCardImage) {
        OcrResponseDto ocr = callOcrApi(idCardImage);

        if (!matchName(name, ocr.getName()) || !matchBirthday(birth, ocr.getBirthday()) || !matchGender(gender, ocr.getSex())) {
            return IdentityVerifyResultDto.builder().verified(false).ocr(ocr).build();
        }

        identityVerifiedRepository.save(IdentityVerified.builder()
                .email(email)
                .ttl(VERIFIED_TTL_SECONDS)
                .build());

        return IdentityVerifyResultDto.builder().verified(true).ocr(ocr).build();
    }

    private OcrResponseDto callOcrApi(MultipartFile idCardImage) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            ByteArrayResource fileResource = new ByteArrayResource(idCardImage.getBytes()) {
                @Override
                public String getFilename() {
                    return idCardImage.getOriginalFilename();
                }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("idCardImage", fileResource);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            OcrResponseDto response = restTemplate.postForObject(
                    aiServerBaseUrl + "/api/v1/ocr", requestEntity, OcrResponseDto.class);

            if (response == null) {
                throw new GlobalException(ResultCode.IDENTITY_VERIFICATION_FAILED);
            }
            return response;
        } catch (IOException e) {
            throw new GlobalException(ResultCode.IDENTITY_VERIFICATION_FAILED);
        }
    }

    private boolean matchName(String userInput, String ocrName) {
        if (ocrName == null) return false;
        return userInput.trim().equals(ocrName.trim());
    }

    private boolean matchBirthday(String userInput, String ocrBirthday) {
        if (ocrBirthday == null || ocrBirthday.length() != 6) return false;
        if (userInput == null || userInput.isBlank()) return false;

        int yy = Integer.parseInt(ocrBirthday.substring(0, 2));
        int mm = Integer.parseInt(ocrBirthday.substring(2, 4));
        int dd = Integer.parseInt(ocrBirthday.substring(4, 6));
        int currentYY = LocalDate.now().getYear() % 100;
        int year = (yy <= currentYY) ? 2000 + yy : 1900 + yy;

        LocalDate ocrDate = LocalDate.of(year, mm, dd);
        String birth = userInput.trim();
        try {
            LocalDate userDate = birth.length() == 8
                    ? LocalDate.parse(birth, DateTimeFormatter.BASIC_ISO_DATE)
                    : LocalDate.parse(birth);
            return userDate.equals(ocrDate);
        } catch (DateTimeParseException e) {
            return false;
        }
    }

    private boolean matchGender(String userInput, String ocrSex) {
        if (ocrSex == null) return false;
        return switch (ocrSex) {
            case "1" -> "MALE".equalsIgnoreCase(userInput);
            case "2" -> "FEMALE".equalsIgnoreCase(userInput);
            default -> false;
        };
    }
}
