# Infra Pre-Backend Checklist

## 1) 배포 서버 기본 준비
- [ ] Docker 설치
- [ ] Docker Compose 설치
- [ ] 배포 디렉토리 생성 (`/opt/marry-go-round`)
- [ ] 서버 시간대 확인 (`Asia/Seoul`)
- [ ] 포트 오픈 확인 (`80`, `443`)

## 2) 환경변수 준비
- [ ] 루트 `.env.example`을 복사해 루트 `.env` 생성
- [ ] `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` 값 확정
- [ ] `REDIS_PASSWORD` 값 확정
- [ ] `JWT_SECRET_KEY` 값 확정
- [ ] `AI_SERVER_BASE_URL`에 외부 FastAPI 서버 주소 반영

## 3) 데이터 보존/복구
- [ ] Postgres 볼륨 백업 정책 수립 (최소 일 1회). **`user_image_tags`는 동일 Postgres·동일 볼륨에 있으므로 DB 백업에 자동 포함**된다 (AI 서버 전용 테이블).
- [ ] Redis 볼륨 백업 필요 여부 결정
- [ ] 장애 시 복구 순서 문서화

## 4) Jenkins 준비
- [ ] GitLab webhook 연동 (`develop`)
- [ ] Jenkins Credentials 등록
  - [ ] `dockerhub-creds`
  - [ ] `deploy-ssh-key`
- [ ] `Jenkinsfile` 운영값 반영
  - [ ] `IMAGE_NAME`
  - [ ] `DEPLOY_HOST`
  - [ ] `DEPLOY_USER`
  - [ ] `DEPLOY_DIR`

## 5) Compose 배포 점검
- [ ] 루트에서 `docker compose --env-file .env up -d` 실행 확인
- [ ] `docker compose ps`로 상태 확인
- [ ] `docker compose logs -f spring-api` 로그 확인
- [ ] `docker compose logs -f nginx` 로그 확인
- [ ] `http://<서버주소>/actuator/health` 응답 확인

## 6) 운영 규칙
- [ ] 이미지 태그는 커밋 SHA 사용 (`latest` 사용 금지)
- [ ] 비밀번호/시크릿은 저장소에 커밋 금지
- [ ] 장애 대응 순서 합의
  - [ ] 컨테이너 상태 확인
  - [ ] 애플리케이션 로그 확인
  - [ ] DB/Redis 연결 확인
