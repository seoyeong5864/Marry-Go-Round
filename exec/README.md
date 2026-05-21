# Marry Go Round — 포팅 매뉴얼 (exec)

> SSAFY 포팅 매뉴얼 제출용. GitLab 클론 이후 빌드·배포·시연까지 수행할 수 있도록 정리했습니다.

## 문서 목록

| 파일 | 내용 |
|------|------|
| [01-build-deploy.md](./01-build-deploy.md) | 소프트웨어 스택, 환경 변수, 빌드·배포, 설정 파일 목록 |
| [02-external-services.md](./02-external-services.md) | 외부 서비스 가입·연동 (AWS S3, Gmail SMTP 등) |
| [db/README.md](./db/README.md) | DB 덤프 생성·복원 방법 |
| [04-demo-scenario.md](./04-demo-scenario.md) | 시연 시나리오 (화면·클릭 단위) |

## 빠른 시작 (로컬)

```bash
git clone <GitLab 저장소 URL>
cd S14P31A102
cp .env.example .env
# .env 값 수정 (비밀번호, JWT, S3, SMTP 등)

docker compose up -d --build
docker exec marry-go-round-ollama ollama pull gemma4:e2b
docker exec marry-go-round-ollama ollama pull qllama/multilingual-e5-small

curl -s http://127.0.0.1:8080/actuator/health
curl -s http://127.0.0.1:8000/api/v1/health
```

배포(prod nginx TLS)는 `docker compose --profile prod` 및 [01-build-deploy.md](./01-build-deploy.md) 참고.

## 제출 전 체크

- [ ] `exec/db/marry_go_round.dump.sql` — 로컬 시드 적용 후 pg_dump (운영 DB 원본 제출 금지)
- [ ] `.env` 실제 비밀값은 Git에 커밋하지 않음
- [ ] 시연 계정이 [04-demo-scenario.md](./04-demo-scenario.md)와 일치
