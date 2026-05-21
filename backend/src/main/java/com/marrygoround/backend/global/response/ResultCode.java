package com.marrygoround.backend.global.response;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ResultCode {

    // 글로벌 1000번대
    SUCCESS(HttpStatus.OK, 0, "정상 처리 되었습니다."),
    INVALID_INPUT(HttpStatus.BAD_REQUEST, 1000, "잘못된 입력값입니다."),

    // 파일/이미지 2000번대
    FILE_SAVE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, 2000, "파일 저장에 실패했습니다."),
    INVALID_FILE_TYPE(HttpStatus.BAD_REQUEST, 2001, "허용되지 않는 파일 형식입니다."),
    INVALID_FILE_SIZE(HttpStatus.BAD_REQUEST, 2002, "파일 크기가 제한을 초과했습니다."),
    MALICIOUS_FILE_DETECTED(HttpStatus.BAD_REQUEST, 2003, "허용되지 않는 파일이 감지되었습니다."),
    TOO_MANY_UPLOAD_REQUESTS(HttpStatus.TOO_MANY_REQUESTS, 2004, "업로드 요청이 너무 많습니다."),
    IMAGE_COUNT_EXCEEDED(HttpStatus.BAD_REQUEST, 2005, "이미지는 최대 10장까지 등록할 수 있습니다."),
    IMAGE_COUNT_INSUFFICIENT(HttpStatus.BAD_REQUEST, 2006, "이미지는 최소 3장 이상 등록해야 합니다."),

    // 인증/회원 3000번대
    SIGN_UP_SUCCESS(HttpStatus.OK, 0, "회원가입 되었습니다."),
    SIGN_OUT_SUCCESS(HttpStatus.OK, 0, "로그아웃 되었습니다."),
    EMAIL_VERIFY_SUCCESS(HttpStatus.OK, 0, "이메일 인증이 완료되었습니다."),
    EMAIL_ALREADY_EXISTS(HttpStatus.CONFLICT, 3000, "이미 사용 중인 이메일입니다."),
    NICKNAME_ALREADY_EXISTS(HttpStatus.CONFLICT, 3001, "이미 사용 중인 닉네임입니다."),
    EMAIL_NOT_VERIFIED(HttpStatus.FORBIDDEN, 3002, "이메일 인증이 필요합니다."),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, 3003, "이메일 또는 비밀번호가 올바르지 않습니다."),
    INVALID_VERIFICATION_CODE(HttpStatus.BAD_REQUEST, 3004, "인증 코드가 올바르지 않습니다."),
    VERIFICATION_CODE_EXPIRED(HttpStatus.BAD_REQUEST, 3005, "인증 코드가 만료되었습니다."),

    // 유저 4000번대
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, 4000, "존재하지 않는 사용자입니다."),
    USER_ALREADY_DELETED(HttpStatus.GONE, 4001, "이미 탈퇴한 사용자입니다."),
    IDENTITY_NOT_VERIFIED(HttpStatus.FORBIDDEN, 4002, "신분증 인증이 필요합니다."),
    IDENTITY_VERIFICATION_FAILED(HttpStatus.BAD_REQUEST, 4003, "신분증 정보가 일치하지 않습니다."),

    // 토큰
    TOKEN_MISSING(HttpStatus.UNAUTHORIZED, 5000, "토큰이 존재하지 않습니다."),
    TOKEN_INVALID(HttpStatus.UNAUTHORIZED, 5001, "유효하지 않은 토큰입니다."),
    TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED, 5002, "토큰이 만료되었습니다."),
    UNAUTHORIZED_ACCESS(HttpStatus.UNAUTHORIZED, 5003, "인증이 필요한 요청입니다."),

    // 세션
    SESSION_NOT_FOUND(HttpStatus.NOT_FOUND, 6000, "세션을 찾을 수 없습니다."),
    SESSION_ALREADY_APPLIED(HttpStatus.CONFLICT, 6001, "이미 소개팅에 신청했습니다."),
    SESSION_APPLY_CLOSED(HttpStatus.BAD_REQUEST, 6002, "소개팅 신청이 마감되었습니다."),
    SESSION_ENTRY_NOT_ALLOWED(HttpStatus.FORBIDDEN, 6003, "세션에 입장할 수 없습니다."),
    SESSION_CANCEL_NOT_ALLOWED(HttpStatus.BAD_REQUEST, 6004, "현재 상태에서는 소개팅 신청을 취소할 수 없습니다."),
    SESSION_APPLY_NOT_FOUND(HttpStatus.NOT_FOUND, 6005, "취소할 소개팅 신청이 없습니다."),
    SESSION_MEMO_NOT_AVAILABLE(HttpStatus.BAD_REQUEST, 6006, "세션 메모를 조회하거나 수정할 수 있는 시간이 아닙니다."),
    SESSION_MEMO_REDIS_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, 6007, "세션 메모 처리 중 오류가 발생했습니다."),
    SESSION_CANCEL_SUCCESS(HttpStatus.OK, 0, "소개팅 참여 취소가 완료되었습니다."),

    // 라운드/OpenVidu
    ROUND_PAIRING_NOT_FOUND(HttpStatus.NOT_FOUND, 7000, "라운드 페어링 정보를 찾을 수 없습니다."),
    ROUND_PAIRING_SAVE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, 7001, "라운드 페어링 저장에 실패했습니다."),
    OPENVIDU_SESSION_NOT_FOUND(HttpStatus.NOT_FOUND, 7002, "OpenVidu 세션을 찾을 수 없습니다."),
    OPENVIDU_SESSION_CREATE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, 7003, "OpenVidu 세션 생성에 실패했습니다."),
    OPENVIDU_TOKEN_CREATE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, 7004, "OpenVidu 토큰 발급에 실패했습니다."),

    // AI 매칭
    MATCHING_BATCH_CONTEXT_NOT_FOUND(HttpStatus.INTERNAL_SERVER_ERROR, 8000, "매칭 배치 컨텍스트를 찾을 수 없습니다."),
    MATCHING_PUBLISH_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, 8001, "AI 매칭 요청 전송에 실패했습니다."),

    // 채팅 9000번대
    CHAT_ROOM_NOT_FOUND(HttpStatus.NOT_FOUND, 9000, "채팅방을 찾을 수 없습니다."),
    CHAT_ROOM_ALREADY_EXISTS(HttpStatus.CONFLICT, 9001, "이미 존재하는 채팅방입니다."),
    CHAT_ROOM_FORBIDDEN(HttpStatus.FORBIDDEN, 9002, "채팅방에 접근 권한이 없습니다."),

    // 투표 10000번대
    VOTE_SUBMIT_SUCCESS(HttpStatus.OK, 0, "투표가 완료되었습니다."),
    VOTE_NOT_AVAILABLE(HttpStatus.FORBIDDEN, 10000, "투표 가능 시간이 아닙니다."),
    VOTE_ALREADY_SUBMITTED(HttpStatus.CONFLICT, 10001, "이미 투표를 제출했습니다."),

    // 신고 11000번대
    REPORT_SUBMIT_SUCCESS(HttpStatus.OK, 0, "신고가 접수되었습니다."),
    REPORT_NOT_IN_ROUND(HttpStatus.FORBIDDEN, 11000, "1:1 라운드 진행 중에만 신고할 수 있습니다."),
    REPORT_ALREADY_SUBMITTED(HttpStatus.CONFLICT, 11001, "이미 이번 라운드에서 신고를 접수했습니다.");
    

    private final HttpStatus status;
    private final int code;
    private final String message;
}
