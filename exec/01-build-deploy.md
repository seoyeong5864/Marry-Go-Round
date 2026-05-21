# 1. 빌드 및 배포 가이드

GitLab 소스 클론 이후 Docker Compose로 기동합니다.

---

## 1.1 소프트웨어 스택 및 버전

| 구분 | 제품 | 버전 |
|------|------|------|
| OS (배포) | Ubuntu | 20.04+ |
| 컨테이너 | Docker + Compose v2 | 24+ |
| JVM | Eclipse Temurin | **17** |
| WAS | Spring Boot | **3.5.0** |
| FE | Node.js + Vite + React | **20** / 18 |
| FE 서빙 | nginx | 1.27-alpine |
| AI | Python + FastAPI | **3.11** |
| DB | PostgreSQL | **16** |
| 캐시 | Redis | **7.4** |
| MQ | RabbitMQ | **3.13** |
| 화상 | OpenVidu | **2.30.0** |
| AI 추론 | Ollama | latest |
| prod 프록시 | nginx + Let's Encrypt | 1.27 |

IDE 권장: IntelliJ (BE), VS Code/Cursor (FE·AI).

---

## 1.2 사전 요구

- RAM 16GB+, 디스크 20GB+
- 배포 EC2: 80/443, **3478 TCP/UDP**, **40000–40200 TCP/UDP** (OpenVidu RTP)

---

## 1.3 클론 및 환경 변수

```bash
git clone <GitLab_Repository_URL>
cd S14P31A102
cp .env.example .env
```

`.env` 필수 항목: `POSTGRES_*`, `REDIS_PASSWORD`, `RABBITMQ_*`, `JWT_SECRET_KEY`, `AI_SERVER_BASE_URL`, `OLLAMA_*`, `SMTP_*`, `AWS_*`, `OPENVIDU_*` (상세는 루트 `.env.example` 주석).

---

## 1.4 빌드·기동

```bash
docker compose --env-file .env up -d --build

docker exec marry-go-round-ollama ollama pull gemma4:e2b
docker exec marry-go-round-ollama ollama pull qllama/multilingual-e5-small

# prod (TLS)
docker compose --env-file .env --profile prod up -d --build
```

모듈별 로컬 개발.

- BE: `cd backend && ./gradlew bootJar` (JDK 17)
- FE: `cd frontend && npm ci && npm run dev`
- AI: `cd ai-server && pip install -r requirements.txt && uvicorn app.main:app --port 8000`

---

## 1.5 배포 (EC2 + Jenkins)

- 서버 `.env`: `/opt/marry-go-round/.env`
- `Jenkinsfile`: `docker compose --env-file ${DEPLOY_DIR}/.env up -d --build`
- `COMPOSE_PROFILES=prod`

**유의**

- `infra/openvidu/kms.sh` 줄바꿈 **LF** (CRLF 시 KMS 실패)
- `OPENVIDU_KMS_EXTERNAL_IPV4` = EC2 퍼블릭 IP
- 스키마: JPA `ddl-auto: update` + AI `ensure_schema`

---

## 1.6 설정 파일 목록

| 파일 | 용도 |
|------|------|
| `.env` | Compose 전역 비밀·URL |
| `docker-compose.yml` | 서비스 정의 |
| `backend/src/main/resources/application.yml` | Spring 공통 |
| `backend/.../application-local.yml` | 로컬 |
| `backend/.../application-prod.yml` | 운영 |
| `ai-server/app/core/config.py` | AI 설정 |
| `infra/nginx/nginx.conf` | prod 라우팅 |
| `infra/openvidu/kms.sh` | WebRTC 외부 IP·RTP |

---

## 1.7 확인·시드

```bash
docker compose ps
curl -s http://127.0.0.1:8080/actuator/health
curl -s http://127.0.0.1:8000/api/v1/health

docker exec -i marry-go-round-postgres psql -U marry_user -d marry_go_round < scripts/seed-test-users.sql
```

시연 계정: `1@test.com`~`8@test.com` / `test1234`
