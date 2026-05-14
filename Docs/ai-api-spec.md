# AI 서버 인터페이스 명세 (백엔드 협업용)

이미지 분석/태깅·**매칭(RabbitMQ)** 에서 **백엔드 ↔ AI 서버**가 주고받는 인터페이스를 정의한다. 구현 계획은 `ai-tagging-plan.md`에 있고, 이 문서는 **계약(Contract)** 만 다룬다.

---

## 0. 한 장 요약

```
[ 백엔드 ]                                        [ AI 서버 ]
   │                                                  │
   │  (1) 회원가입 / 이미지 등록 / 이미지 삭제          │
   │                                                  │
   ├─── publish(RabbitMQ) ──────────────────────────►│  consume → VLM 분석 → DB upsert/delete
   │                                                  │
   │                                                  ▼
   │                                       [ user_image_tags ]   ← AI 서버 전용 (write)
   │
   │  (2) 금·화 매칭 회차 — 신청자 전원 publish           │
   │                                                  │
   ├─── matching.round.requested ───────────────────►│  consume → 유사도 → 남4·여4 그룹
   │                                                  │
   │◄── matching.round.completed / failed ────────────┤  publish 결과
```

(2) 상세는 **`Docs/ai-matching-api-spec.md`** (동일 Exchange `ai.events`, routing key만 분리).

핵심 원칙.

- **이미지 단위 처리**. 메시지/DB 행/태그 모두 `image_id`가 PK.
- **이벤트 1건 = 메시지 1건**. 회원가입 시 N장이면 N번 publish.
- **백엔드는 `user_image_tags` 테이블에 직접 write 하지 않는다**.

---

## 1. RabbitMQ 토폴로지


| 항목                   | 값                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| Exchange             | `ai.events` (type. topic, durable. true)                                                        |
| Queue                | `ai.image-tag.q` (durable. true)                                                                |
| Routing keys         | `image.tag.requested`, `image.tag.deleted`                                                      |
| Dead Letter Exchange | `ai.dlx` (type. topic, durable. true)                                                           |
| Dead Letter Queue    | `ai.image-tag.dlq` (durable. true)                                                              |
| Bindings             | `ai.image-tag.q ← ai.events ← image.tag.`*                                                      |
| Message properties   | `delivery_mode = 2` (persistent), `content_type = application/json`, `content_encoding = utf-8` |

### 1.1 매칭 (주 2회, 비동기)

| 항목 | 값 |
| --- | --- |
| Exchange | `ai.events` (위 표와 동일) |
| Queue (AI) | `ai.matching.q` |
| Queue (백엔드 결과 소비) | `backend.matching.result.q` (이름은 프로젝트에 맞게 조정) |
| Routing keys | `matching.round.requested`, `matching.round.completed`, (선택) `matching.round.failed` |
| Dead Letter Queue | `ai.matching.dlq` |

메시지 스키마·멱등·정책은 **`ai-matching-api-spec.md`** 전문을 따른다.

---

## 2. 메시지 명세

### 2.1 `image.tag.requested` (분석 요청)

회원가입 시 / 마이페이지에서 이미지 등록 시 **동일한 메시지 타입을 공유한다**. 백엔드의 발행 트리거만 다를 뿐 routing key/스키마/처리 로직은 같다. 구분이 필요한 경우 `source` 필드로만 식별한다(로깅/통계 용도, 처리 분기 없음).

**이미지 1장당 1개 메시지**.

```json
{
  "event": "IMAGE_TAG_REQUESTED",
  "occurred_at": "2026-05-12T11:25:00+09:00",
  "request_id": "uuid-v4",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234",
  "image_url": "https://cdn.example.com/users/7c9e6679-7425-40de-944b-e07fc1f90ae7/a1b2c3d4-e5f6-4789-a012-345678901234.jpg",
  "source": "SIGNUP"
}
```


| 필드            | 타입                    | 필수  | 설명                                                  |
| ------------- | --------------------- | --- | --------------------------------------------------- |
| `event`       | string                | Y   | 고정값 `IMAGE_TAG_REQUESTED`                           |
| `occurred_at` | string(ISO 8601, KST) | Y   | 백엔드 발행 시각                                           |
| `request_id`  | string(UUID)          | Y   | 추적용. 워커 로그에 그대로 남김                                  |
| `user_id`     | string(UUID)          | Y   | `users.id`와 동일한 RFC 4122 문자열. `user_image_tags.user_id`·매칭 메시지(`ai-matching-api-spec.md`)와 **표현 통일**. |
| `image_id`    | string(UUID)          | Y   | `user_images.id` (DB 행 PK, RFC 4122 문자열)                       |
| `image_url`   | string                | Y   | S3에서 접근 가능한 URL (presigned 또는 public). 60초 이상 유효 권장 |
| `source`      | enum                  | Y   | `SIGNUP` / `PROFILE_UPDATE`                         |


발행 규칙.

- 회원가입/이미지 등록 **트랜잭션 커밋 후** publish. 백엔드는 outbox 패턴 또는 `@TransactionalEventListener(phase = AFTER_COMMIT)` 로 보장한다 (백엔드 합의 완료).
- 사용자 1명당 이미지는 **최소 3장 ~ 최대 10장**. 백엔드에서 보장.
- 등록 시 동일 `image_id`가 이전에 존재했을 가능성은 없음(신규 PK). AI 서버는 upsert로 처리.

### 2.2 `image.tag.deleted` (삭제 요청)

마이페이지에서 이미지 삭제 시 발행. **이미지 1장당 1개 메시지**.

```json
{
  "event": "IMAGE_TAG_DELETED",
  "occurred_at": "2026-05-12T11:30:00+09:00",
  "request_id": "uuid-v4",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234"
}
```


| 필드            | 타입                    | 필수  | 설명                      |
| ------------- | --------------------- | --- | ----------------------- |
| `event`       | string                | Y   | 고정값 `IMAGE_TAG_DELETED` |
| `occurred_at` | string(ISO 8601, KST) | Y   |                         |
| `request_id`  | string(UUID)          | Y   |                         |
| `user_id`     | string(UUID)          | Y   | `users.id` 문자열                         |
| `image_id`    | string(UUID)          | Y   | 삭제할 행 PK (`user_images.id`와 동일 문자열)                |


발행 규칙.

- 백엔드의 이미지 삭제 트랜잭션 커밋 후 publish (`AFTER_COMMIT` 보장).
- 존재하지 않는 `image_id`여도 AI 서버는 ACK (idempotent).
- 동일 `image_id`의 `requested`가 아직 처리되지 않은 상태에서 `deleted`가 도착해도 별도 보장은 하지 않는다 (§3.3 참조).

---

## 3. AI 서버 처리 계약

### 3.1 분석 요청 처리 (`image.tag.requested`)

1. 메시지 검증 (필수 필드 / 타입). 실패 시 ACK + 로그 (재처리 의미 없음).
2. `user_image_tags`에 `(image_id, user_id, image_url, status='PENDING')` upsert.
3. 이미지 다운로드 → 리사이즈 → base64.
4. Ollama VLM 호출 → JSON 파싱 → 화이트리스트 정규화 (최대 3개).
5. 성공 → `tags`, `status='COMPLETED'`, `updated_at` upsert → ACK.
6. 실패 분기.
  - 일시 오류(네트워크/타임아웃 등) → NACK(`requeue=false`) → DLQ 이동.
  - 데이터 오류(다운로드 404, 모델 거부 등) → `status='FAILED'`, `error_message` 기록 후 ACK.

### 3.2 삭제 요청 처리 (`image.tag.deleted`)

1. 메시지 검증.
2. `DELETE FROM user_image_tags WHERE image_id = $1`.
3. 결과 행수와 무관하게 ACK (idempotent).

### 3.3 순서 보장과 고아 데이터 정책

- RabbitMQ는 단일 큐 + prefetch=1이라 도착한 메시지는 순서대로 처리됨.
- **그러나 등록/삭제 메시지 사이의 순서는 백엔드도 AI 서버도 보장하지 않는다** (합의 완료).
- 가능한 시나리오와 결과.
  - `requested` → `deleted` 정상 순서. 분석 결과가 upsert된 뒤 DELETE → 행 없음. **정상**.
  - `deleted` → `requested` 역순. DELETE는 0행 영향 → 이후 분석이 끝나면 `user_image_tags`에 행 생성 → 백엔드 `user_images`엔 없음. **고아 행 발생**.
- **고아 행은 허용한다.** 매칭 시 백엔드가 활성 image_id만 사용하면 정합성 문제 없음. 별도 정리 정책은 운영 단계에서 결정(미정).

### 3.4 멱등성

- 동일 `image_id`로 `requested`가 여러 번 와도 결과는 같음 (upsert).
- 동일 `image_id`로 `deleted`가 여러 번 와도 결과는 같음 (DELETE).
- 백엔드의 재시도/재발행에 대해 안전.

---

## 4. 시나리오

### 4.1 회원가입 (이미지 5장 업로드)

```
백엔드:
  - users INSERT
  - user_images INSERT × 5  (각 행에 UUID PK `user_images.id` 발급, 예: `a1111111-1111-4111-8111-111111111101` ~ `...105`)
  - 트랜잭션 커밋
  - publish image.tag.requested × 5  (각 `image_id`별)

AI 서버:
  - 메시지 5건 순차 소비
  - 각각 user_image_tags upsert (status: PENDING → COMPLETED)
  - 5건 완료까지 약 1~2분 (CPU 추론 기준)
```

### 4.2 마이페이지 이미지 추가 (1장 추가)

```
백엔드:
  - user_images INSERT (새 UUID PK 예: `b2222222-2222-4222-8222-222222222299`)
  - 트랜잭션 커밋
  - publish image.tag.requested × 1

AI 서버:
  - upsert + 분석 + 결과 기록
```

### 4.3 마이페이지 이미지 삭제

```
백엔드:
  - user_images DELETE WHERE id = 'a1b2c3d4-e5f6-4789-a012-345678901234'::uuid
  - 트랜잭션 커밋
  - publish image.tag.deleted × 1

AI 서버:
  - DELETE FROM user_image_tags WHERE image_id = 'a1b2c3d4-e5f6-4789-a012-345678901234'::uuid
```

---

## 5. 검증용 동기 HTTP API (운영에서는 호출 X)

테스트/디버깅용으로만 노출. 백엔드는 운영 트래픽에서 호출하지 않는다.

```http
POST /api/v1/tag
Content-Type: application/json

{
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "image_url": "https://cdn.example.com/users/7c9e6679-7425-40de-944b-e07fc1f90ae7/a1b2c3d4-e5f6-4789-a012-345678901234.jpg"
}
```

응답.

```json
{
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "tags": ["감성카페", "반려동물"],
  "elapsed_ms": 12345
}
```

상태 코드.


| 코드  | 상황          |
| --- | ----------- |
| 200 | 정상          |
| 400 | 필드 누락/형식 오류 |
| 422 | 이미지 다운로드 실패 |
| 504 | 모델 응답 타임아웃  |


---

## 6. 백엔드의 태그 조회 방식 (확정 · 2026-05-13)

**백엔드는 매칭 목적으로 `user_image_tags`를 조회하지 않는다.** 태그는 **AI 서버가 매칭 라운드 처리 시** DB에서 읽어 유사도·그룹화에만 사용한다(`ai-matching-api-spec.md` §6.1·§6.2).

과거 후보(참고용, 현재 채택 안 함).

1. AI 서버가 `GET /api/v1/users/{user_id}/tags`를 제공
2. 백엔드가 `user_image_tags` 테이블을 직접 read (read-only role)
3. (매칭 요청 메시지에 태그 스냅샷 포함 — 비권장, 단일 진실 원천 깨짐)

---

## 7. 카테고리 화이트리스트 (잠정 — 컨펌 필요)

```
["아웃도어", "감성카페", "반려동물", "미니멀리스트", "헬스/운동",
 "맛집탐방", "여행", "음악/공연", "패션/뷰티", "게임/덕질"]
```

- 변경 시 AI 서버 프롬프트와 화이트리스트를 **동시에** 수정.
- 추가/삭제는 운영 중에도 가능하지만, 기존 행은 그대로 유지(과거 분류는 현재 화이트리스트에 의해 재해석되지 않음).

---

## 8. 변경 로그

- 2026-05-12: 초안. RabbitMQ 토폴로지, 두 가지 이벤트 메시지, 시나리오, 검증용 HTTP API 정의.
- 2026-05-13: 이미지 태깅 메시지·검증용 `POST /api/v1/tag`의 **`user_id`를 UUID 문자열**로 통일(`users.id`·`user_image_tags`·`ai-matching-api-spec.md`와 동일 규약). 예시 UUID 정리.
- 2026-05-13: §6 확정. 백엔드는 매칭용으로 `user_image_tags`를 읽지 않으며, 태그는 AI 매칭 워커만 사용.
