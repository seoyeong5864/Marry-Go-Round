# AI 매칭 API 명세 (백엔드 협업용)

**주 2회**(금 주말신청·화 평일신청) 회차마다 백엔드가 **해당 회차 신청자 전원**을 **RabbitMQ 메시지**로 내면, AI 서버 워커가 **비동기로** 유사도 매칭을 돌리고 **남 4·여 4** 그룹 결과를 다시 큐로 돌려준다. 이미지 태깅은 `ai-api-spec.md`와 **동일 Exchange**를 쓰고 routing key만 분리한다.

---

## 0. 비즈니스 흐름 (한 장)


| 요일      | 신청 구분    | 백엔드 동작(개략)                                            |
| ------- | -------- | ----------------------------------------------------- |
| **금요일** | 주말 신청 회차 | 신청자 전원 확정 후 `matching.round.requested` **1건** publish |
| **화요일** | 평일 신청 회차 | 동일                                                    |


```
[ 백엔드 ]                              [ RabbitMQ ai.events ]           [ AI 워커 ]
   │                                         │                              │
   │  matching.round.requested               │                              │
   ├──────── publish ───────────────────────►│── bind ─► ai.matching.q ────►│ consume
   │  session_participants_id, applicants…   │                              │ → 유사도
   │                                         │◄── publish ──────────────────┤
   │◄── consume matching.round.completed     │   groups, unmatched…         │
```

- **동기 HTTP는 사용하지 않는다**가 1차 계획이다. 수동 검증용으로만 §7에 선택 사항을 둔다.
- 백엔드는 **신청 마감·DB 반영 후** publish. 트랜잭션 커밋 후 발행 권장(`ai-api-spec.md` 이미지 태깅과 동일 원칙).

**그룹 규칙.** 각 그룹은 **남 4 + 여 4**(총 8명). 그룹 배열에는 완성된 조합만 넣는다.

**미매칭.** 8명으로 묶이지 못한 인원은 `**unmatched_user_ids`** 한 배열에만 넣는다.

---

## 1. 용어


| 용어             | 의미                                                                                                                |
| -------------- | ----------------------------------------------------------------------------------------------------------------- |
| 매칭 풀(batch)    | 금·화 중 한 번의 매칭 실행 단위. `**session_participants_id`는 백엔드 `session_participants.id`(UUID PK)와 동일**하며 멱등·결과 저장 키로 쓴다 |
| 신청자(applicant) | 그 회차 신청 확정 사용자. 메시지 body에 **전원**                                                                                  |
| 그룹(group)      | 남 4 + 여 4 한 팀                                                                                                     |


---

## 2. 식별자·멱등

- `**session_participants_id` 하나만 쓴다.** 값은 **항상** 백엔드 `session_participants.id`( **UUID** )와 같다. JSON에는 **RFC 4122 문자열**(따옴표 필수). 중복 publish 방지·매칭 결과를 해당 행에 붙일 때·로그 상관관계에 동일 값을 쓴다.
- 메시지 단위 추적이 필요하면 RabbitMQ `message_id` 프로퍼티 또는 백엔드 로그에 `session_participants_id`를 남긴다.

---

## 3. 사전 조건 (백엔드 보장)

1. **성별(요청만).** `applicants[].sex`에 `MALE` / `FEMALE`. AI는 성별을 추정하지 않는다.
2. **태그.** `user_image_tags`에 **COMPLETED** 행이 없으면 §6.2에 따라 그룹 후보에서 제외된다.
3. **중복.** 동일 `user_id`(UUID 문자열)가 `applicants`에 두 번 이상이면 AI는 **DLQ** 또는 `matching.round.failed` 중 합의된 쪽으로 처리.
4. **멱등.** 동일 `session_participants_id`로 `matching.round.requested`가 중복 발행되면 §2와 같이 처리(이미 완료 시 no-op 또는 동일 completed 재발행 등 팀 합의).

---

## 4. RabbitMQ 토폴로지

이미지 태깅과 **동일 Exchange·DLX**를 재사용한다.


| 항목                    | 값                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| Exchange              | `ai.events` (topic, durable. true) — `ai-api-spec.md` §1과 동일                                            |
| Queue (AI 소비)         | `ai.matching.q` (durable. true)                                                                         |
| Queue (백엔드 소비, 결과)    | `backend.matching.result.q` (durable. true) — 이름은 백엔드 레포에서 조정 가능                                        |
| Routing keys (요청)     | `matching.round.requested`                                                                              |
| Routing keys (성공)     | `matching.round.completed`                                                                              |
| Routing keys (실패, 선택) | `matching.round.failed`                                                                                 |
| Dead Letter Exchange  | `ai.dlx` (topic, durable. true)                                                                         |
| Dead Letter Queue     | `ai.matching.dlq` (durable. true)                                                                       |
| Bindings              | `ai.matching.q` ← `ai.events` ← `matching.round.requested`                                              |
|                       | `backend.matching.result.q` ← `ai.events` ← `matching.round.completed` (및 필요 시 `matching.round.failed`) |
| Message properties    | `delivery_mode = 2`, `content_type = application/json`, `content_encoding = utf-8`                      |


**Prefetch.** AI 워커는 `prefetch_count=1` 권장.

---

## 5. 메시지 명세

### 5.1 `matching.round.requested` (매칭 요청)

**회차당 메시지 1건.**

```json
{
  "event": "MATCHING_ROUND_REQUESTED",
  "occurred_at": "2026-05-16T09:00:00+09:00",
  "session_participants_id": "f9042100-0000-4000-8000-000000000001",
  "application_slot": "WEEKEND",
  "applicants": [
    { "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7", "sex": "MALE" },
    { "user_id": "6ba7b810-9dad-11d1-80b4-00c04fd430c8", "sex": "FEMALE" }
  ]
}
```


| 필드                        | 타입               | 필수  | 설명                                                                                                                                                         |
| ------------------------- | ---------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `event`                   | string           | Y   | 고정 `MATCHING_ROUND_REQUESTED`                                                                                                                              |
| `occurred_at`             | string(ISO 8601) | Y   | 발행 시각                                                                                                                                                      |
| `session_participants_id` | string(UUID)     | Y   | **멱등·저장 키.** 백엔드 `session_participants.id`와 동일한 **UUID**. JSON에서는 **RFC 4122 문자열**(하이픈 포함). |
| `application_slot`        | enum             | Y   | `WEEKEND`, `WEEKDAY`                                                                                                                                       |
| `applicants`              | object[]         | Y   | 신청자 전원. 빈 배열 허용 → completed에 빈 그룹                                                                                                                          |


`applicants[]` 원소.


| 필드        | 타입     | 필수  | 설명                                                                                                                 |
| --------- | ------ | --- | ------------------------------------------------------------------------------------------------------------------ |
| `user_id` | string | Y   | 백엔드 `users.id`와 동일. **UUID PK면 RFC 4122 문자열**(JSON에서는 따옴표 필수). AI DB `user_image_tags.user_id`와 **같은 표현**이어야 조인된다. |
| `sex`     | enum   | Y   | `MALE` | `FEMALE`                                                                                                  |


**대안.** `applicants` 대신 `male_user_ids` + `female_user_ids`(각각 **UUID 문자열 배열**). **둘 다 오면 무효.**

### 5.2 `matching.round.completed` (매칭 성공)

```json
{
  "event": "MATCHING_ROUND_COMPLETED",
  "occurred_at": "2026-05-16T09:02:34+09:00",
  "session_participants_id": "f9042100-0000-4000-8000-000000000001",
  "application_slot": "WEEKEND",
  "groups": [
    {
      "group_index": 0,
      "user_ids": [
        "7c9e6679-7425-40de-944b-e07fc1f90ae7",
        "f47ac10b-58cc-4372-a567-0e02b2c3d479",
        "a3bb189e-8bf9-3888-c2f2-29d3f9212de0",
        "2c7f9c4d-1e88-4b3a-9c71-8f2e6d5c4b3a",
        "6ba7b810-9dad-11d1-80b4-00c04fd430c8",
        "550e8400-e29b-41d4-a716-446655440000",
        "e8b7a44b-8dfc-4c8e-a9f2-3c2d1e0f5a6b",
        "9f3e5b2a-1c4d-4e7f-8a9b-0c1d2e3f4a5b"
      ],
      "debug_tags": ["감성카페", "반려동물", "여행"]
    }
  ],
  "unmatched_user_ids": [
    "b8a7c6d5-e4f3-4210-9a8b-7c6d5e4f3a2b",
    "d1c2b3a4-5e6f-4789-a012-3456789abcde"
  ],
  "elapsed_ms": 152340
}
```


| 필드                        | 타입        | 설명                                                                                                                                                  |
| ------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `session_participants_id` | string(UUID) | 요청과 동일. `session_participants.id`(UUID)                                                                                                           |
| `groups`                  | object[]  | 완성 그룹만                                                                                                                                              |
| `groups[].group_index`    | number    | 0부터                                                                                                                                                 |
| `groups[].user_ids`       | string[8] | **항상 길이 8. 앞 4개는 남성, 뒤 4개는 여성** UUID 문자열(`[M,M,M,M,F,F,F,F]`).                                                                                      |
| `groups[].debug_tags`     | string[]  | **선택.** 디버깅·로그·스테이징 확인용. 그룹 8명의 태그 집계에서 뽑은 **주요 카테고리 문자열**(화이트리스트와 동일 규약). **운영 비즈니스 규칙·정산에 사용하지 않는다.** 없거나 빈 배열이어도 됨. 개수 상한 **10개 권장**(페이로드 과다 방지) |
| `unmatched_user_ids`      | string[]  | 그 어떤 그룹에도 넣지 못한 사용자 UUID(성별 무관 한 목록)                                                                                                                |
| `elapsed_ms`              | number    | 워커 처리 시간(ms)                                                                                                                                        |


**그룹 수 상한.** 남·여 집합을 M, F라 하면 \text{maxgroups} = \min(\lfloor|M|/4\rfloor,\lfloor|F|/4\rfloor).

**점수.** `score` 같은 수치는 넣지 않는다.

`**debug_tags` 선정.** 구현 세부(예: 그룹 내 태그 등장 빈도 상위, 유사도 기여 상위, 단순 유니온 후 정렬)는 AI 서버 내부 결정. 계약은 **문자열 배열의 존재와 용도(디버깅 전용)** 만 보장한다.

### 5.3 `matching.round.failed` (선택)

```json
{
  "event": "MATCHING_ROUND_FAILED",
  "occurred_at": "2026-05-16T09:01:00+09:00",
  "session_participants_id": "f9042100-0000-4000-8000-000000000001",
  "application_slot": "WEEKEND",
  "error_code": "INVALID_PAYLOAD",
  "message": "applicants and male_user_ids both present"
}
```

`failed`를 쓰지 않으면 **DLQ 본문 + 모니터링**만으로도 운영 가능하다.

### 5.4 AI 워커 처리 계약

1. `ai.matching.q`에서 수신 → `session_participants_id` 기준 락·멱등(구현 선택) → `user_image_tags` 조회 → 그룹화.
2. 성공 시 `matching.round.completed` publish 후 메시지 **ACK**.
3. 일시적 오류는 NACK requeue **최대 N회** 제한. 영구 실패는 DLQ 또는 `failed` 후 ACK — 팀 합의.

---

## 6. 정책 (확정)

### 6.1 유사도 입력

- **확정.** 매칭 유사도·그룹화에 쓰는 태그는 **AI 서버 DB의 `user_image_tags`만** 사용한다. 백엔드가 태그 JSON을 메시지 body에 중복 실어 보내지 않는다.
- `**user_image_tags.user_id`는 백엔드 `users.id`(UUID)와 동일한 문자열 표현**이어야 한다. 이미지 태깅 이벤트(`ai-api-spec.md`)의 `user_id`와 타입·포맷을 **통일**한다(마이그레이션 시 일괄 변경).

### 6.2 태그 없음·불완전

- **확정.** `user_image_tags` 기준으로 **유효(COMPLETED) 태그가 없는** 신청자는 **그룹에 넣지 않는다.** 해당 `user_id`는 `**unmatched_user_ids`에만** 넣는다. 나머지 인원으로 가능한 만큼 남4·여4 그룹을 구성한 뒤 `**matching.round.completed`** 를 발행한다.
- 그룹이 **0개**여도(예: 전원 태그 부재) 동일하게 `completed`로 처리한다. `groups`는 `[]`, 미매칭·태그 없음 인원은 `unmatched_user_ids`에 모은다.

### 6.3 보안

- **확정.** RabbitMQ 브로커·AMQP 포트는 **내부망**(VPC, Docker 내부 네트워크 등)에서만 접근 가능하게 둔다.
- **Management UI**(예: 15672)는 **운영 환경에서 인터넷에 공개하지 않는다.** 필요 시 SSH 터널 또는 제한된 관리망에서만 접근한다.

---

## 7. 동기 HTTP (비권장, 검증용)

- `POST /api/v1/matching/rounds` — body는 §5.1과 동일 필드, 응답은 §5.2와 동일 shape.

---

## 8. 백엔드 구현 체크리스트

- `matching.round.requested` publish (`session_participants_id` 멱등)
- `backend.matching.result.q` bind 및 completed 소비
- `groups[].user_ids` 순서 `[M×4, F×4]`·UUID 문자열 가정에 맞춰 도메인 저장
- AI 측 `ai.matching.q` · 워커(`app.matching_worker`) · DLQ — Compose `ai-matching-worker`로 구동(로컬에서 `backend.matching.result.q` 선언·바인딩 포함).

---

## 9. 변경 로그

- 2026-05-13: 초안~비동기 전환 등 이전 항목 유지.
- 2026-05-13: `round_id` 제거 → `**session_participants_id`**(`session_participants.id` **UUID**, JSON 문자열). `**user_id` UUID 문자열** 및 예시 RFC 정리. (이전 BIGINT·JSON 정수 설명 폐기.)
- 2026-05-13: §8 AI 매칭 워커 구현 반영(`app.matching_worker`, `backend.matching.result.q` 로컬 선언). §6과 `ai-api-spec.md` §6 백엔드 비조회 정책 정렬.

