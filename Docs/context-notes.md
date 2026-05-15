<!-- 인프라/배포 작업 중 내린 결정과 그 이유를 누적 기록하는 컨텍스트 노트 -->

# Context Notes — Marry Go Round 인프라

다음 세션(사람/에이전트)이 결정을 다시 유도하지 않도록, **무엇을 했는지보다 왜 그렇게 했는지**를 남긴다. 새 결정이 생기면 맨 아래에 날짜와 함께 추가한다.

---

## 0. 현재 아키텍처 한눈에

- 단일 EC2 + Docker Compose
- 외부 진입점은 Nginx(80/443) 한 곳, 그 외 모든 포트는 `127.0.0.1` 바인딩
- 서비스 구성
  - `nginx` (리버스 프록시 + Let's Encrypt TLS)
  - `frontend` (Vite + React, 정적 파일 서빙용 Nginx 내장)
  - `spring-api` (Spring Boot 3.5, Java 17)
  - `ai-api` (FastAPI, Python 3.11)
  - `postgres` 16, `redis` 7.4, `rabbitmq` 3.13-management, `openvidu` 2.30 dev
- CI/CD는 Jenkins 단일 파이프라인 (`develop` → 빌드 → Compose 재기동 → 헬스체크)
- 도메인: `marrygoround.co.kr`

---

## 1. 큰 방향성 결정

### 1.1 Kubernetes/Helm 안 쓴다
- 이전 프로젝트(`S14P11A508/infra`)는 K8s + Helm 기반이었다.
- 현 프로젝트는 단일 EC2 + 단일 운영자 + 짧은 일정. K8s 도입 비용이 효익을 크게 넘는다.
- 결정. **Docker Compose만으로 운영**. 향후 트래픽 늘면 그때 마이그레이션 검토.

### 1.2 MongoDB / ChromaDB 제거
- 초기 레퍼런스에 있었지만 현 도메인에서 필요 없음. 운영 부담만 늘어나서 제거.
- 영속 데이터는 **Postgres 단일**로 간다.

### 1.3 메시지 브로커는 RabbitMQ
- Redis Stream도 후보였지만, DLQ/라우팅/관리 UI를 표준으로 가져가기 위해 RabbitMQ 채택.
- AMQP/관리 포트는 `127.0.0.1`만 노출. 외부 노출 금지(SSH 터널로만 접근).

### 1.4 AI 서버는 같은 Compose 안에서 운영
- 처음엔 외부 FastAPI 서버 가정으로 `AI_SERVER_BASE_URL`을 외부 URL로 두려 했음.
- 운영 단순화 위해 같은 Compose에 `ai-api`로 합치고, 내부 DNS `http://ai-api:8000` 사용.
- **매칭**은 `Docs/ai-matching-api-spec.md`대로 **RabbitMQ 비동기**가 1차 계획이다(금·화 회차별 `matching.round.requested` → AI 워커 → `matching.round.completed`). 과거 메모의 “동기 검증 후 비동기 전환”은 폐기.

---

## 2. Compose / 네트워크 결정

### 2.1 모든 외부 트래픽은 Nginx만 통과
- 처음엔 `spring-api`에 `127.0.0.1:8080` 포트를 열어두었다가 "address already in use" 충돌 발생.
- 결정. **백엔드 포트는 호스트에 바인딩하지 않는다**. 로컬에서 직접 호출하고 싶으면 `docker compose exec` 또는 SSH 터널 사용.
- 예외. Redis(`127.0.0.1:6379`), RabbitMQ(`127.0.0.1:5672/15672`)는 GUI/디버깅 위해 로컬 바인딩 유지.

### 2.2 서비스 이름 vs 컨테이너 이름
- Nginx의 `proxy_pass`는 **Compose 서비스 이름**을 쓴다 (`spring-api`, `frontend`, `ai-api`).
- `container_name`(`marry-go-round-api` 등)은 `docker ps` 가독성용일 뿐, DNS와 무관.
- 헷갈리지 말 것. `proxy_pass http://marry-go-round-api:8080`으로 쓰면 안 됨.

### 2.3 `.env` 위치
- 운영 `.env`는 **`/opt/marry-go-round/.env`** 하나만 존재. Git에 커밋 금지(`.gitignore`).
- Jenkins는 `--env-file /opt/marry-go-round/.env`로만 주입. `docker-compose.yml` 안의 `env_file:` 지시는 제거(작업 디렉토리 기준 탐색해서 충돌나기 때문).
- 개발용 별도 `.env.dev`는 만들지 않는다. 같은 파일로 로컬/운영 모두 다룬다(값만 사람이 바꿈).

### 2.4 환경변수 주입 흐름
- `${POSTGRES_DB}` 등은 Compose가 치환 → 컨테이너 environment로 전달 → Spring `application.yml`에서 `${SPRING_DATASOURCE_URL}` 식으로 매핑.
- 새 변수 추가 시 **`.env.example`도 같이 갱신**한다(팀원 동기화용).

---

## 3. Jenkins 파이프라인 결정

### 3.1 Docker Hub push 안 한다
- 빌드 → 같은 서버에서 즉시 `docker compose up -d --build`.
- 단일 서버라 레지스트리 경유 이득 없음. Hub 자격증명 관리 부담만 줄어듦.
- 다중 서버로 확장하면 그때 push 단계 추가.

### 3.2 배포 단계는 "철거 → 빌드 → 헬스체크"
1. `docker compose down --remove-orphans` (실패 무시)
2. 잔존 컨테이너 강제 제거 (`docker rm -f` 명시 나열, 실패 무시)
3. `docker compose --env-file ... up -d --build`
4. `Health Check` 단계는 `retry(10) { sleep 10; curl /actuator/health }` — Spring 기동 워밍업 시간 대응.
- 컨테이너 이름 충돌 / 502(워밍업) 에러는 위 두 패턴으로 잡았다. 비슷한 증상이 또 나오면 이 두 곳을 먼저 본다.

### 3.3 빌드 컨텍스트
- `APP_DIR = './backend'` 명시. 루트에서 도커 빌드하면 Dockerfile을 못 찾음.

---

## 4. Nginx 결정

### 4.1 라우팅 규칙
- `/api/`, `/swagger-ui/`, `/swagger-ui.html`, `/v3/api-docs/` → `spring-api:8080`
- 그 외 `/` → `frontend:80`
- 즉 백엔드 API와 프론트 SPA가 같은 도메인을 공유. CORS 신경 안 써도 됨.

### 4.2 SPA 새로고침 404 대응
- 프론트 컨테이너 안의 Nginx에 `try_files $uri $uri/ /index.html` 필수.
- `frontend/nginx.conf`로 분리해서 Dockerfile에서 `/etc/nginx/conf.d/default.conf`로 복사.
- 외부 Nginx(`infra/nginx/nginx.conf`)에는 이 directive 안 넣어도 됨(프록시만 함).

### 4.3 HTTPS
- Let's Encrypt 인증서를 호스트 `/etc/letsencrypt`에 두고 Compose에서 read-only로 마운트.
- `LETSENCRYPT_DIR` 환경변수로 경로 가변화. 인증서 갱신은 호스트의 cron(certbot)에 위임.

---

## 5. Spring Boot 결정

### 5.1 `ddl-auto`
- 운영 프로파일은 `validate`로 고정. 처음 배포 시 `users` 테이블이 없어서 부팅 실패한 적 있음.
- **임시 해결**로 `update`를 절대 운영에 넣지 않는다. Flyway 도입을 다음 작업으로 둔다(미완).
- 지금은 수동 DDL 또는 임시 `update` 후 다시 `validate`로 되돌리는 흐름.

### 5.2 SpringDoc / Swagger
- `@OpenAPIDefinition(servers = {@Server(url = "/")})`로 서버 URL을 상대경로 고정 → Nginx 프록시 뒤에서도 Swagger UI가 정상 호출 가능.
- `/swagger-ui.html`을 별도 `location =`으로 매칭하는 이유는 정확 경로 매칭 필요해서.

### 5.3 SecurityConfig
- 헬스/Swagger/`/api/ping`만 `permitAll`. 나머지는 인증 필수.
- 도메인으로 접속하면 401(`5003 인증되지 않은 접근입니다`)이 정상. 이거는 에러 아님.

---

## 6. 프론트엔드 결정

- Vite + React (TSX) SPA.
- `package-lock.json`은 **반드시 커밋**. CI에서 `npm ci` 사용을 강제하기 위해 `.gitignore`에서 제외.
- 빌드 결과는 `dist/` → 컨테이너 안의 Nginx가 정적 서빙.
- API 베이스 URL은 `VITE_API_BASE_URL`. 배포 환경에선 같은 도메인이므로 빈 값/상대경로 권장.
- Linux 빌드는 **대소문자 엄격**. import 경로(`./ui/button` vs `./ui/Button`)는 항상 실제 파일명에 맞춘다. Windows에서 통과해도 Docker(linux) 빌드에서 깨진다.

---

## 7. AI 서버 결정

- FastAPI + Uvicorn, 포트 8000.
- 헬스체크는 `/api/v1/health`. Compose의 `spring-api`가 `depends_on: ai-api: service_healthy`로 대기.
- **매칭**은 `Docs/ai-matching-api-spec.md`대로 **RabbitMQ 비동기**(주 2회 금·화 회차, `matching.round.requested` → 워커 → `completed`). 동기 HTTP는 검증용만. 임베딩 기반은 추후 별도 결정.

---

## 8. Git 컨벤션

- Git Flow (`main`/`develop`/`feature/*`/`fix/*`).
- Conventional Commits (`type(scope): subject`). 한글 subject 허용.
- **검증 훅은 두지 않는다**(생산성 저하). MR 템플릿/커밋 템플릿은 자동 생성만.
- 한 커밋 = 한 줄로 설명 가능한 한 가지 변경.

---

## 9. 알려진 이슈 / 미완 작업

- [ ] DB 마이그레이션 도구 미도입. 현재 스키마는 수동 관리. **Flyway 도입 필요**.
- [ ] RabbitMQ Consumer(`worker.py`, `rabbitmq_client.py`) 미구현 — 이미지 태깅 + 매칭 워커.
- [ ] RabbitMQ 매칭 큐·바인딩(`ai.matching.q`, `backend.matching.result.q`, `matching.round.*`) — `ai-matching-api-spec.md`
- [ ] 백엔드에서 회원가입 이벤트 publish 미구현.
- [ ] RabbitMQ end-to-end 테스트 미진행.
- [ ] `npm audit` high severity 1건. 배포 안정화 후 점검.
- [ ] Postgres/Redis 백업 정책 미수립 (`infra-pre-backend-checklist.md` 3번 참조).

---

## 10. 운영 빠른 참조

- 배포 강제 재기동
  ```bash
  cd /opt/marry-go-round
  docker compose --env-file .env down --remove-orphans
  docker compose --env-file .env up -d --build
  ```
- 로그 확인
  ```bash
  docker logs -f marry-go-round-api
  docker logs -f marry-go-round-nginx
  ```
- Redis GUI 접근 (로컬에서)
  ```bash
  ssh -L 6379:127.0.0.1:6379 <user>@<ec2>
  # 그 후 RedisInsight에서 127.0.0.1:6379
  ```
- RabbitMQ 관리 UI
  ```bash
  ssh -L 15672:127.0.0.1:15672 <user>@<ec2>
  # http://127.0.0.1:15672
  ```

---

## 11. AI 이미지 태깅 (별도 문서 — `ai-tagging-plan.md`, `ai-api-spec.md` 참조)

상세 계획은 `Docs/ai-tagging-plan.md`, 백엔드 협업 인터페이스는 `Docs/ai-api-spec.md`. 여기엔 핵심 결정만 남긴다.

- **모델**. `gemma4:e2b` (Ollama 공식 라이브러리, Q4_K_M, 약 7.2GB). 한국어 + 비전 지원.
  - 폐기된 안. `hf.co/unsloth/gemma-4-E2B-it-GGUF:UD-Q4_K_XL` — Ollama v0.23.2 runtime이 `unknown model architecture: 'gemma4'`로 거부. unsloth 빌드와 Ollama runtime 간 호환 lag. 공식 매니페스트로 전환하여 해결.
  - 정확도 부족 시 `.env`의 `OLLAMA_MODEL=gemma4:e2b-it-q8_0`(8.1GB)로 한 줄 승격 가능. 다만 EC2 16GB에서 Q8은 여유 메모리 빠듯(약 2GB).
- **런타임**. Ollama 컨테이너 추가, AI 서버는 HTTP 호출. `OLLAMA_BASE_URL=http://ollama:11434`.
- **이미지 입력**. S3 URL → AI 서버 다운로드 → 896 리사이즈 → base64. 백엔드는 `user_images.image_url`을 메시지에 그대로 넣음.
- **처리 단위**. **이미지 1장 = 메시지 1건 = DB 행 1개**. 사용자 단위 아님. `image_id`가 PK.
- **태그 스키마**. **10개 카테고리 중 최대 3개**. Ollama `format: "json"` + 화이트리스트 후처리.
- **카테고리 잠정안**. 아웃도어/감성카페/반려동물/미니멀리스트/헬스·운동/맛집탐방/여행/음악·공연/패션·뷰티/게임·덕질. 기획/백엔드 컨펌 필요.
- **DB**. 테이블 `user_image_tags(image_id PK, user_id, image_url, tags JSONB, status, error_message, ...)`. **AI 서버 전용 write**, 백엔드는 read 정책 별도 결정.
- **호출 방식**. 비동기 RabbitMQ.
  - Exchange `ai.events` (topic, durable)
  - Queue `ai.image-tag.q`, Routing keys `image.tag.requested` / `image.tag.deleted`
  - DLQ `ai.image-tag.dlq` + DLX `ai.dlx`
- **이벤트 트리거**. 회원가입 완료(`source=SIGNUP`) / 마이페이지 이미지 등록(`source=PROFILE_UPDATE`) / 마이페이지 이미지 삭제. 모두 백엔드에서 publish.
- **publish 보장**. 백엔드는 트랜잭션 커밋 후 publish (outbox 또는 `@TransactionalEventListener(AFTER_COMMIT)`). 합의 완료.
- **등록/삭제 순서 보장 안 함**. 역순으로 도착하면 고아 행 발생 가능 — **고아 허용**. 매칭 시 백엔드 활성 image_id 기준으로만 사용.
- **회원가입/등록 메시지 통합**. 단일 routing key `image.tag.requested` 공유. `source` 필드로만 구분(처리 분기 없음).
- **사용자당 이미지 제약**. 최소 3 ~ 최대 10. 백엔드가 보장, AI 서버는 검증만.
- **PR 분리**. PR 1(단일 이미지 동기 검증) → PR 2(테이블 + 영속화) → PR 3(RabbitMQ 워커, 등록/삭제 핸들러).
- **폐기된 안**.
  - 사용자 단위 단일 행 저장(`user_lifestyle_tags`) → 이미지별 등록/삭제 추적 불가라 폐기. `user_image_tags`로 재설계.
  - "Mock 우선 후 VLM 교체"(`ai_pipeline_architecture.md` 5.1) → 처음부터 실제 VLM으로.
- **검색 결과 주의**. 2026-05-12 기준 외부 검색이 Gemma 4를 아직 인덱싱 못 함. 모델 호환성은 사용자/실측을 신뢰.
- **매칭**은 `Docs/ai-matching-api-spec.md` — **RabbitMQ 비동기**(동일 `ai.events`, `matching.round.*` routing key). 금·화 회차마다 신청자 전원 `applicants`를 `requested`로 publish(`session_participants_id` = `session_participants.id` UUID, `user_id` = UUID 문자열). AI 워커가 `user_image_tags` 기반 유사도로 남4·여4 그룹 후 `completed`/`failed` publish. 태그를 백엔드가 직접 읽을지는 `ai-api-spec.md` §6.
- **매칭 태그·보안(확정).** 유사도는 `user_image_tags`만. COMPLETED 태그 없는 신청자는 그룹 제외·`unmatched_user_ids`만(`ai-matching-api-spec.md` §6.2). RabbitMQ·Management UI는 내부망·비공개(동 문서 §6.3).
- **Ollama 메모리**. `mem_limit: 10g` (gemma4:e2b 약 7.2GB + KV cache + 작업 메모리 여유). 기존 `6g`는 모델 로드 시점에 OOM 위험.

---

## 변경 로그

- 2026-05-12: 초기 작성. 지금까지의 결정사항 정리.
- 2026-05-12: §11 AI 이미지 태깅 결정 추가.
- 2026-05-12: §11 카테고리 6→10/2→3, 단위 사용자→이미지로 재설계, 등록/삭제 이벤트 추가. `ai-api-spec.md` 신설.
- 2026-05-12: §11 백엔드와 합의 사항 반영 — publish AFTER_COMMIT 보장, 회원가입/등록 메시지 통합, 등록/삭제 순서 보장 안 함(고아 허용).
