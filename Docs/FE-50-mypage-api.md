# [FE] 마이페이지 API 연동 작업

## 작업 브랜치

- `feat/FE/50-mypage-api`

## 관련 이슈

- `S14P31A102-50`

## 작업 내용

- 마이페이지 프로필 조회용 API 모듈을 추가했다.
- 공통 API 요청 유틸을 추가해 토큰 기반 `Authorization` 헤더와 `CommonResponse.data` 응답 처리를 공통화했다.
- `ProfilePage`가 기존 mock API 대신 실제 마이페이지 API 모듈을 사용하도록 변경했다.
- 자기소개, 기본 정보, 커리어 및 학력, 라이프스타일 저장 시 `PATCH /api/users/me` 요청을 보내도록 연결했다.
- 백엔드 마이페이지 API가 아직 준비되지 않은 환경에서도 화면 확인이 가능하도록 mock fallback을 유지했다.
- 메인 페이지의 대표 소개팅 세션 조회와 참여 신청을 API 모듈로 분리했다.
- 랜딩 페이지는 현재 정적 소개 화면이라 API 호출을 추가하지 않았다.
- 소개팅 세션 참여 대기방의 세션 정보 조회와 입장 처리 요청을 API 모듈로 분리했다.
- 대기방의 입장 가능 시간, 메모 placeholder, 기기 준비 팁을 서버 응답으로 교체할 수 있게 했다.
- 화상 소개팅 화면의 OpenVidu 라운드 토큰 조회, 메모 자동 저장, 신고 제출 요청을 API 모듈로 분리했다.
- 화상 소개팅 화면의 상대 프로필, 남은 시간, 라운드 정보를 서버 응답으로 교체할 수 있게 했다.
- 투표 화면의 후보 조회, 투표 메모 자동 저장, 선택 후보 제출 요청을 API 모듈로 분리했다.
- 투표 화면의 후보 목록, 최대 선택 가능 인원, 남은 시간, 메모 placeholder를 서버 응답으로 교체할 수 있게 했다.
- 1:1 채팅 화면의 대화방 목록 조회, 메시지 조회, 메시지 전송, 읽음 처리 요청을 API 모듈로 분리했다.
- 채팅 상대 프로필 패널의 MBTI, 자기소개, 관심사 정보를 서버 응답으로 교체할 수 있게 했다.
- 알림 패널의 알림 목록 조회, 개별 읽음 처리, 전체 읽음 처리, 읽지 않은 알림 수 조회를 API 모듈로 분리했다.
- 헤더 알림 배지가 서버의 읽지 않은 알림 수를 우선 표시하도록 연결했다.
- 로그인 페이지와 헤더 로그인 모달이 `/api/auth/login`을 호출하고, 응답 토큰과 사용자 ID를 `localStorage`에 저장하도록 변경했다.
- 회원가입 페이지의 이메일 인증 발송/확인을 `/api/auth/email/send-code`, `/api/auth/email/verify-code`로 연결했다.
- 회원가입 완료 시 `/api/auth/register` 호출 후 같은 계정으로 자동 로그인하여 기존 가입 완료 흐름을 유지했다.
- 본인 인증 파일 업로드는 추후 백엔드 엔드포인트와 교체하기 쉽도록 `verifyIdCard` API 함수로 분리하고, 현재 미구현 상태에서는 로컬 fallback을 유지했다.

## API 연동 기준

### 마이페이지

- 조회: `GET /api/users/me`
- 수정: `PATCH /api/users/me`
- 인증: `localStorage.accessToken`을 `Bearer` 토큰으로 전송
- 기본 API 주소: `VITE_API_BASE_URL`이 있으면 해당 값을 사용하고, 없으면 현재 origin 기준 상대 경로 사용

### 메인 페이지 세션

- 대표 세션 조회: `GET /api/sessions/featured`
- 대표 세션 참여 신청: `POST /api/sessions/{sessionId}/registrations`
- 기본 API 주소와 인증 방식은 마이페이지와 동일하게 공통 API 유틸을 사용

### 소개팅 세션 참여 대기방

- 대기방 세션 정보 조회: `GET /api/sessions/current/waiting-room`
- 대기방 입장 처리: `POST /api/sessions/{sessionId}/entries`
- 입장 처리 요청에는 대기방에서 작성한 메모를 함께 전송

### 화상 소개팅

- 라운드 토큰 조회: `GET /api/sessions/{sessionId}/rounds/token?roundNumber={roundNumber}&userId={userId}`
- 라운드 메모 저장: `PUT /api/sessions/{sessionId}/rounds/{roundNumber}/memo`
- 라운드 상대 신고: `POST /api/sessions/{sessionId}/rounds/{roundNumber}/reports`
- 현재 백엔드에 존재하는 라운드 토큰 API 응답을 기준으로 `openViduToken`, `partnerId`, `roundNumber`, `openViduSessionId`를 화면 상태에 연결

### 투표

- 투표 후보 조회: `GET /api/sessions/{sessionId}/votes`
- 투표 메모 저장: `PUT /api/sessions/{sessionId}/votes/memo`
- 투표 제출: `POST /api/sessions/{sessionId}/votes`
- 투표 제출 요청에는 `selectedUserIds`와 투표 메모를 함께 전송

### 1:1 채팅

- 대화방 목록 조회: `GET /api/chats/rooms`
- 대화방 메시지 조회: `GET /api/chats/rooms/{roomId}/messages`
- 메시지 전송: `POST /api/chats/rooms/{roomId}/messages`
- 대화방 읽음 처리: `POST /api/chats/rooms/{roomId}/read`
- 메시지 전송 요청에는 `text`를 전송

### 알림

- 알림 목록 조회: `GET /api/notifications`
- 읽지 않은 알림 수 조회: `GET /api/notifications/unread-count`
- 개별 알림 읽음 처리: `POST /api/notifications/{notificationId}/read`
- 모든 알림 읽음 처리: `POST /api/notifications/read-all`

### 인증 및 회원가입

- 로그인: `POST /api/auth/login`
- 회원가입: `POST /api/auth/register`
- 이메일 인증번호 발송: `POST /api/auth/email/send-code`
- 이메일 인증번호 확인: `POST /api/auth/email/verify-code`
- 본인 인증 파일 업로드: `POST /api/auth/identity/verify`
- 로그인 성공 시 `accessToken`, `tokenType`, `userId`를 `localStorage`에 저장

## 검증

- `npm run build` 성공

## 참고 사항

- 현재 백엔드에는 마이페이지 전용 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기존 더미 프로필로 fallback한다.
- 백엔드 API 스펙이 확정되면 `frontend/src/api/profile.ts`의 endpoint와 payload 매핑만 맞추면 된다.
- 현재 백엔드에는 대표 세션 조회/신청 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기본 세션 정보로 fallback한다.
- 랜딩 페이지는 서버 상태에 따라 바뀌는 수치나 공지 영역이 생기면 별도 API 연동 대상으로 분리한다.
- 현재 백엔드에는 대기방 조회/입장 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기본 대기방 정보와 로컬 입장 흐름으로 fallback한다.
- 현재 프론트에는 OpenVidu SDK 연결이 아직 없어, 라운드 토큰은 연결 준비 상태 표시에만 사용한다.
- 현재 백엔드에는 라운드 메모/신고 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기존 화면 흐름을 유지한다.
- 현재 백엔드에는 투표 후보 조회/제출 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기존 더미 후보와 로컬 제출 흐름을 유지한다.
- 현재 백엔드에는 채팅 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기존 더미 대화방과 메시지를 유지한다.
- 현재 백엔드에는 알림 API가 아직 확인되지 않아, `404`, `405`, 네트워크 실패 상황에서는 기존 더미 알림과 로컬 읽음 처리 흐름을 유지한다.
- 현재 백엔드에는 본인 인증 파일 업로드 API가 확인되지 않아, `404`, `405` 상황에서는 로컬 인증 완료 흐름을 유지한다.
