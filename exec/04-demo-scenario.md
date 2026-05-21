# 4. 시연 시나리오

**URL** 로컬 `http://localhost` 또는 배포 `https://marrygoround.co.kr`  
**계정** `1@test.com`~`8@test.com` / `test1234` (시드 후)  
**브라우저** Chrome, 카메라·마이크 허용  

---

## 사전 준비

```bash
docker compose --env-file .env up -d --build
docker exec marry-go-round-ollama ollama pull gemma4:e2b
docker exec -i marry-go-round-postgres psql -U marry_user -d marry_go_round < scripts/seed-test-users.sql
```

매칭·세션 즉시 시연 (local, Swagger/Test API).

1. 8명 `POST /api/sessions/apply` (동일 pool·날짜)  
2. `POST /api/test/matching/trigger?pool=WEEKEND&date=YYYY-MM-DD`  
3. `POST /api/test/session/setup?sessionId=...&roundDurationSec=60&totalRounds=4`  

---

## A. 회원가입 (5분)

| 단계 | 동작 | 결과 |
|------|------|------|
| 1 | 랜딩 → **회원가입** | 가입 플로우 |
| 2 | 이메일 → **인증 메일 발송** → 코드 입력 | 인증 완료 |
| 3 | 신분증 업로드 → **OCR 인증** | 이름·생년·성별 일치 |
| 4 | 프로필 입력 → **가입 완료** | 로그인 가능 |

---

## B. 프로필·AI 태깅 (3분)

| 단계 | 동작 | 결과 |
|------|------|------|
| 1 | **로그인** | 홈/마이페이지 |
| 2 | 마이페이지 → 사진 **업로드** | S3 저장, 태깅 큐 발행 |
| 3 | 1~2분 대기 | `user_image_tags` COMPLETED |
| 4 | 태그 확인 | 상·하위 관심사 표시 |

---

## C. 신청·매칭 (5분)

| 단계 | 동작 | 결과 |
|------|------|------|
| 1 | **소개팅 신청** (WEEKEND/WEEKDAY) | APPLIED |
| 2 | 8명 신청 후 Test API **matching/trigger** | 8인 세션·MATCHED |
| 3 | **내 세션** 확인 | sessionId·일정 |

---

## D. 화상 로테이션 (10분)

| 단계 | 동작 | 결과 |
|------|------|------|
| 1 | **대기실** 입장 | 카메라 미리보기 |
| 2 | **session/setup** 후 라운드 시작 | PROGRESS |
| 3 | **화상 입장** | 1:1 WebRTC 연결 |
| 4 | 4라운드 전환 | 페어·방 변경 |
| 5 | **신고** (선택) | 퇴장·대기방 |

화상 실패 시: EC2 `OPENVIDU_KMS_EXTERNAL_IPV4`, UDP 3478·40000-40200 확인.

---

## E. 투표·1:1 채팅 (7분)

| 단계 | 동작 | 결과 |
|------|------|------|
| 1 | 세션 종료 → **투표** | 후보 선택 |
| 2 | **제출** | 저장 |
| 3 | 상호 투표 시 | 매칭 성공 |
| 4 | **1:1 채팅방** | STOMP 메시지 송수신 |

---

## 5분 축약

로그인 → 마이페이지(태그) → 대기실·화상 1라운드 → 투표 → (상호 투표 시) 채팅
