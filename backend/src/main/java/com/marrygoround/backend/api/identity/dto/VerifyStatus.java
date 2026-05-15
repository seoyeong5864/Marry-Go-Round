// 신분증 OCR 인증 결과 상태값
package com.marrygoround.backend.api.identity.dto;

public enum VerifyStatus {
    SUCCESS,
    INFO_MISMATCH,
    OCR_FAILED
}
