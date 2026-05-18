// 이미지 태그 분석 요청의 발생 출처를 구분하는 열거형
package com.marrygoround.backend.api.user.messaging;

public enum ImageTagSource {
    SIGNUP,         // 회원가입 시 업로드
    PROFILE_UPDATE  // 프로필 수정 시 업로드
}
