// 신분증 OCR 인증 서비스 인터페이스
package com.marrygoround.backend.api.identity.service;

import org.springframework.web.multipart.MultipartFile;

public interface IdentityVerificationService {

    boolean verify(String email, String name, String birth, String gender, MultipartFile idCardImage);
}
