// 신분증 OCR 인증 서비스 인터페이스
package com.marrygoround.backend.api.identity.service;

import com.marrygoround.backend.api.identity.dto.IdentityVerifyResultDto;
import org.springframework.web.multipart.MultipartFile;

public interface IdentityVerificationService {

    IdentityVerifyResultDto verify(String email, String name, String birth, String gender, MultipartFile idCardImage);
}
