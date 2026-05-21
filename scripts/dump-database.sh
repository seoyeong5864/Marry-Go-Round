#!/usr/bin/env bash
# PostgreSQL 덤프를 exec/db/marry_go_round.dump.sql 로 저장
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${ROOT}/exec/db/marry_go_round.dump.sql"
CONTAINER="${POSTGRES_CONTAINER:-marry-go-round-postgres}"
USER="${POSTGRES_USER:-marry_user}"
DB="${POSTGRES_DB:-marry_go_round}"

mkdir -p "${ROOT}/exec/db"
docker exec "${CONTAINER}" pg_dump -U "${USER}" -d "${DB}" --no-owner --no-acl > "${OUT}"
echo "Wrote ${OUT}"
