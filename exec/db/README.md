# 3. DB 덤프

## 제출용 덤프 (권장)

**운영 DB 원본 제출 금지.** 로컬 Compose + 시드 후 덤프를 `exec/db/marry_go_round.dump.sql` 로 제출합니다.

```bash
docker compose --env-file .env up -d postgres
# BE 기동으로 JPA 테이블 생성 후, 또는 전체 up 후:
docker exec -i marry-go-round-postgres psql -U marry_user -d marry_go_round < scripts/seed-test-users.sql

bash scripts/dump-database.sh
# → exec/db/marry_go_round.dump.sql
```

## 복원

```bash
docker compose up -d postgres
docker exec -i marry-go-round-postgres psql -U marry_user -d marry_go_round < exec/db/marry_go_round.dump.sql
docker compose --env-file .env up -d
```

## 덤프 없이 시작

1. `docker compose up -d` → JPA + AI `ensure_schema` 로 테이블 생성  
2. `scripts/seed-test-users.sql` 실행  

## 보조 시드

- `scripts/seed-test-users.sql` — 유저 29명 (`test1234`)
- `ai-server/dev-fixtures/seed_matching_user_image_tags.sql` — 매칭 태그

## 주요 테이블

- Spring: `users`, `sessions`, `session_participants`, `reports`, `votes`, `chat_*` …
- AI: `user_image_tags`, `matching_processed_rounds`
