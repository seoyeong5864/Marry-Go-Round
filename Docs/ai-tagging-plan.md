<!-- AI 서버 이미지 분석/태깅 기능 구현 계획과 단계별 체크리스트 -->

# AI 이미지 분석/태깅 구현 계획

VL 모델(sLLM) 기반 라이프스타일 태깅. **이미지 단위**로 분석하고 저장하며, 회원가입/이미지 등록/이미지 삭제 이벤트를 RabbitMQ로 비동기 처리한다. 백엔드 협업용 인터페이스는 별도 문서 `Docs/ai-api-spec.md` 참조.

---

## 1. 확정 결정사항

| 항목 | 값 | 비고 |
|---|---|---|
| 호출 방식 | 비동기 (RabbitMQ) | PR 1만 검증용 동기 엔드포인트 |
| 모델 | `gemma4:e2b` | Ollama 공식 라이브러리, Q4_K_M, 약 7.2GB. 정확도 부족 시 `gemma4:e2b-it-q8_0`(8.1GB)으로 승격 가능 |
| 런타임 | Ollama (Compose 별도 컨테이너) | HTTP `http://ollama:11434` |
| 이미지 입력 | URL (S3) → 다운로드 → base64 → Ollama | `user_images.image_url` 사용 |
| 출력 | 고정 10개 카테고리 중 최대 3개 (JSON) | Ollama JSON mode + 화이트리스트 후처리 |
| 처리 단위 | **이미지 1개 = 분석 1건 = 행 1개** | 등록/삭제 추적 가능 |
| DB | **AI 서버 전용 테이블** `user_image_tags` (PK = `image_id`) | 백엔드는 직접 write 안 함, read 정책은 별도 결정 |
| 사용자당 이미지 | 최소 3개, 최대 10개 | 백엔드가 보장 (AI 서버는 검증만) |
| 인프라 | EC2 4 vCPU / 15Gi RAM / GPU 없음 | 한 장 추론 5~30초 예상 |
| 태그 카테고리 (잠정) | `아웃도어`, `감성카페`, `반려동물`, `미니멀리스트`, `헬스/운동`, `맛집탐방`, `여행`, `음악/공연`, `패션/뷰티`, `게임/덕질` | **기획팀/백엔드 컨펌 필요** |

---

## 2. 단계별 PR 계획

### PR 1 — VLM 호출 검증 (단일 이미지 동기 엔드포인트, DB/큐 없음)

**목표**. EC2에서 모델이 실제로 도는지, 한국어 태그가 카테고리 안에서 합리적으로 나오는지 확인.

체크리스트.

- [ ] `docker-compose.yml`에 `ollama` 서비스 추가 (CPU only, mem_limit 10g)
- [ ] `ollama_data` 볼륨 추가
- [ ] 첫 배포 후 EC2에서 수동으로 `docker exec marry-go-round-ollama ollama pull gemma4:e2b`
- [ ] `.env.example`/`.env`에 `OLLAMA_BASE_URL`, `OLLAMA_MODEL`, `OLLAMA_TIMEOUT_SEC` 추가
- [ ] `ai-server/requirements.txt`에 `httpx`, `Pillow` 추가
- [ ] `app/core/vlm_client.py` — Ollama HTTP 클라이언트 (`/api/generate`, `format=json`)
- [ ] `app/services/image_loader.py` — URL 다운로드 + 리사이즈 + base64
- [ ] `app/services/tag_service.py` — 프롬프트 빌드 + 호출 + 화이트리스트 정규화 (단일 이미지)
- [ ] `app/api/v1/tag.py` — `POST /api/v1/tag` (요청. `{ image_id, user_id, image_url }`, 응답. `{ image_id, user_id, tags[], elapsed_ms }`)
- [ ] `prompts/tag_extraction.txt` — 한국어 프롬프트 템플릿
- [ ] 단위 테스트 — `vlm_client`는 모킹, `tag_service` 정규화 로직 검증
- [ ] README 업데이트

검수.

- 한국어 태그가 카테고리 안에서 출력되는지 Swagger UI에서 직접 확인
- 단일 이미지 응답시간 측정 (목표 30초 이내)

### PR 2 — DB 저장 추가

**목표**. 이미지 단위 결과 영속화 + 상태 머신.

체크리스트.

- [x] `app/core/db.py` — `asyncpg` 또는 `sqlalchemy[asyncio]` 연결 풀
- [x] `requirements.txt`에 DB 드라이버 추가
- [x] 마이그레이션 — `user_image_tags` 테이블 (스키마는 §3.4)
- [x] 마이그레이션 도구 결정 (Alembic 권장 / 단순 init.sql)
- [ ] AI 전용 DB role(`marrygoround_ai`) + 해당 테이블만 권한 — **보류**(운영 필요 시 적용)
- [x] `.env`에 `AI_POSTGRES_*` 환경변수 추가
- [x] `app/repositories/image_tag_repo.py` — upsert / delete by image_id / status 전이
- [x] PR 1 동기 엔드포인트가 DB까지 반영되는지 통합 테스트
- [x] 운영용 백업 정책 메모 (`infra-pre-backend-checklist.md` 갱신, Postgres 백업에 `user_image_tags` 포함 안내)

### PR 3 — RabbitMQ Worker (비동기 풀스택)

**목표**. 백엔드의 회원가입/이미지 등록/이미지 삭제 이벤트를 받아 처리.

체크리스트.

- [x] `requirements.txt`에 `aio-pika` 추가
- [x] `app/core/rabbitmq_client.py` — 연결/채널/exchange/queue/dlq 선언
- [x] Exchange `ai.events` (topic, durable)
- [x] Queue `ai.image-tag.q` (durable)
  - Routing keys. `image.tag.requested`, `image.tag.deleted`
- [x] DLQ `ai.image-tag.dlq` + DLX `ai.dlx`
- [x] `app/worker.py` — 컨슈머 (prefetch=1)
  - `image.tag.requested`. PR 1의 `tag_service` 호출 → DB upsert
  - `image.tag.deleted`. DB에서 image_id 행 삭제
- [x] 메시지 스키마 — `Docs/ai-api-spec.md` 와 일치
- [x] 실패 정책 — 일시 오류는 NACK + DLQ, 데이터 오류는 ACK + FAILED 기록
- [x] Compose에 `ai-worker` 추가 (또는 `ai-api` 안에서 별도 프로세스)
- [ ] 백엔드 측 publish는 백엔드 PR에서 분리
- [ ] end-to-end 테스트 — RabbitMQ 관리 UI로 메시지 publish 후 동작 확인

---

## 3. 인터페이스 사양

### 3.1 동기 엔드포인트 (PR 1 — 검증용, 운영에서는 호출하지 않음)

```http
POST /api/v1/tag
Content-Type: application/json

{
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "image_url": "https://cdn.example.com/users/104/img1.jpg"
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

### 3.2 프롬프트 (한국어 강제 + JSON 강제)

```
너는 사용자의 라이프스타일을 분석하는 분류기야.
주어진 이미지를 보고 아래 10개 카테고리 중 가장 잘 맞는 것 최대 3개를 고른다.
어디에도 해당하지 않으면 빈 배열을 반환한다.

카테고리: ["아웃도어", "감성카페", "반려동물", "미니멀리스트", "헬스/운동", "맛집탐방", "여행", "음악/공연", "패션/뷰티", "게임/덕질"]

반드시 다음 JSON 스키마로만 응답한다. 그 외 어떤 설명/접두어/마크다운도 금지.
{ "tags": ["..."] }
```

Ollama 호출 시 `"format": "json"` 옵션 추가.

### 3.3 정규화

1. 응답 JSON 파싱
2. 각 항목을 카테고리 화이트리스트와 정확 일치 매칭
3. 매칭 실패 항목 폐기, 0~3개로 자르기
4. 중복 제거

### 3.4 DB 스키마 (PR 2)

```sql
CREATE TABLE user_image_tags (
  image_id      UUID         PRIMARY KEY,
  user_id       UUID         NOT NULL,
  image_url     VARCHAR(512) NOT NULL,
  tags          JSONB        NOT NULL DEFAULT '[]'::jsonb,
  status        VARCHAR(20)  NOT NULL,            -- PENDING | COMPLETED | FAILED
  error_message TEXT,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_image_tags_user_id ON user_image_tags(user_id);
```

- `image_id`는 백엔드 `user_images.id`와 1:1 (FK 제약은 걸지 않음 — 별 DB user/스키마 분리 고려)
- 사용자 단위 태그가 필요하면 `SELECT user_id, jsonb_agg(DISTINCT t) FROM ... CROSS JOIN jsonb_array_elements_text(tags) t GROUP BY user_id` 형태로 조회

---

## 4. Compose 변경 미리보기 (PR 1 적용)

```yaml
ollama:
  image: ollama/ollama:latest
  container_name: marry-go-round-ollama
  restart: unless-stopped
  mem_limit: 10g
  volumes:
    - ollama_data:/root/.ollama
  networks:
    - app-net
```

`ai-api` 환경변수 추가.

```yaml
OLLAMA_BASE_URL: http://ollama:11434
OLLAMA_MODEL: gemma4:e2b
OLLAMA_TIMEOUT_SEC: 120
```

볼륨 추가.

```yaml
volumes:
  ollama_data:
```

---

## 5. 환경변수 (PR 1 추가분)

| 키 | 기본값 | 비고 |
|---|---|---|
| `OLLAMA_BASE_URL` | `http://ollama:11434` | Compose 내부 DNS |
| `OLLAMA_MODEL` | `gemma4:e2b` | 모델 교체 시 이 값만 변경. Q8 승격은 `gemma4:e2b-it-q8_0` |
| `OLLAMA_TIMEOUT_SEC` | `120` | 단일 호출 타임아웃 |
| `IMAGE_DOWNLOAD_TIMEOUT_SEC` | `10` | S3 다운로드 타임아웃 |
| `IMAGE_MAX_EDGE_PX` | `896` | 리사이즈 한도 (Gemma 비전 입력 사이즈) |
| `AI_POSTGRES_HOST` | (비움) | 비우면 태그 API는 DB 저장 생략. Compose에서는 `postgres` |
| `AI_POSTGRES_PORT` | `5432` | |
| `AI_POSTGRES_USER` | | DB 사용자 |
| `AI_POSTGRES_PASSWORD` | | |
| `AI_POSTGRES_DATABASE` | | DB 이름 |
| `RABBITMQ_HOST` | (비움) | 이미지 태그 워커용. 비우면 `python -m app.worker` 미사용. Compose에서는 `rabbitmq` |
| `RABBITMQ_PORT` | `5672` | |
| `RABBITMQ_USER` / `RABBITMQ_PASSWORD` / `RABBITMQ_VHOST` | | 백엔드·워커와 동일 브로커 계정 |

---

## 6. 리스크와 대응

| 리스크 | 대응 |
|---|---|
| 첫 배포 후 모델 pull (수 GB) | EC2에 수동 `ollama pull` 1회. CI/CD에 넣지 않음. |
| CPU 추론 속도 (이미지 1장 30초+) | 비동기 + 한 장씩 호출 + 입력 리사이즈로 완화. 문제 시 모델/양자화 재선택. |
| Ollama OOM (swap 0) | `mem_limit: 10g` + 모니터링. 필요 시 swap 추가 또는 인스턴스 업그레이드. |
| Gemma 4 runtime 호환 | unsloth 빌드는 v0.23.2에서 `unknown architecture 'gemma4'`로 거부. 공식 라이브러리 `gemma4:e2b`만 사용. |
| 동시에 회원가입 다발로 큐 폭주 | 워커 prefetch=1, 큐는 RabbitMQ가 보존. 사용자 1명당 최대 10개 메시지. |
| 모델 응답이 JSON 어김 | `format: "json"` + 화이트리스트로 강제. 깨지면 빈 배열. |
| 한국어 태그 매칭 실패 | 정확 일치만 통과. 영어로 답하면 사전 또는 프롬프트 재조정. |
| 이미지 등록 직후 삭제 (race) | 순서 보장하지 않음. 역순이면 분석 후 고아 행 발생 가능. **고아 행 허용**(`ai-api-spec.md` §3.3). 매칭 시 백엔드의 활성 image_id 기준으로 사용. |
| 백엔드 read 채널 | 매칭용 `user_image_tags` 조회는 백엔드가 하지 않음(`ai-api-spec.md` §6). 그 외 read는 별도 결정 |

---

## 7. 미정/추후 결정

- 카테고리 10개 잠정안 — **기획/백엔드 컨펌 필요**
- 마이그레이션 도구 (Alembic vs 단순 init.sql)
- AI 전용 DB user 분리 여부
- 워커 컨테이너 분리 여부 (`ai-worker` vs `ai-api` 안)
- 매칭 시점에 백엔드가 태그 읽는 방식 — **매칭용 DB 조회 없음**(`ai-api-spec.md` §6). 기타 UX용 API는 미정.

---

## 8. 변경 로그

- 2026-05-13: `ai-api-spec.md` §6 백엔드 태그 비조회 확정. `ai-matching-worker`(매칭 전용) Compose 서비스.
- 2026-05-12: 카테고리 6→10/2→3, 단위 사용자→이미지로 재설계. 회원가입·등록·삭제 이벤트 모두 이미지 단위로 통일.
- 2026-05-12: 초안 작성. PR1/2/3 분리.
