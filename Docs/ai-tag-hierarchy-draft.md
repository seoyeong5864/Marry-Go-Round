# 이미지 태그 계층 구조 초안 (상위 12 · 하위 36 · DB · API)

**상태:** 초안 v2 (기획·백엔드·AI 합의 전)  
**기준 코드:** `ai-server/app/services/tag_service.py`, `user_image_tags`, `POST /api/v1/tag`, `matching_service.jaccard`

> **현행 코드**는 아직 상위 **10개**·하위 없음(`tags`만). 본 문서는 **계층 구조 도입 PR** 기준안이다.

---

## 1. 설계 원칙

| 구분 | 컬럼/필드 | 용도 | 매칭 |
|------|-----------|------|------|
| **상위 태그** | `tags` (JSONB `string[]`) | **상위 12개** 카테고리, **최대 2개** | **Jaccard만 사용** (복잡도 동일) |
| **하위 태그** | `tags_detail` (JSONB) | 구체 활동/장면, **최대 2개** | 1차는 표시·품질용 |

- VLM은 **하위 36개 화이트리스트**에서만 선택. **None 클래스(빈 배열) 필수** (§2.3).
- 서버가 `DETAIL_TO_PARENT`로 `tags` 자동 산출.
- **잘못된 태그 1개**가 Jaccard에 섞이는 것보다 **태그 0개**가 매칭 방어에 유리하다.

### 1.1 v2에서 바뀐 점 (요약)

| 구분 | 변경 |
|------|------|
| **삭제** | `디저트맛집`, `미니멀리스트`·`무채색코디`·`정돈된공간`, `악기연주` |
| **병합** | 디저트류 → **`디저트카페`**만 (카페 vs 베이커리 식당 구분 폐기) |
| **개편** | `미니멀리스트` → **`홈라이프`** (집·일상) |
| **확장** | `음악/공연` → **`문화/공연`** (전시·뮤지컬) |
| **추가** | 맛 **`오마카세`·`술자리펍`**, 레저 **`골프`·`테니스`·`수영수상`**, 스포츠 구기 3종 유지 |

### 1.2 상위 카테고리 역할 (겹침 방지)

| 상위 | 넣는 것 | 넣지 않는 것 |
|------|---------|----------------|
| **감성카페** | 카페·브런치·**디저트+음료** (테이블 위 케이크·커피) | 레스토랑 코스·이자카야 |
| **맛집탐방** | 한식·일식/양식·**오마카세**·**술자리/펍** | 카페 디저트만 |
| **홈라이프** | 집 인테리어·집 요리·독서/휴식 | 전신 OOTD·헬스장 |
| **패션/뷰티** | 코디·메이크업 (배경·옷이 보일 때) | 하얀 벽 얼굴 클로즈업만 |
| **헬스/운동** | 헬스장·홈트·요가 | 구기 직관·골프·테니스 |
| **스포츠** | 야구·축구·농구 **관람/응원** | 골프·테니스 **참여** |
| **레저** | 골프·테니스·수영/서핑 등 **참여·필드** | 야구장 응원 |

---

## 2. 상위 12 · 하위 36 태그 표

하위 태그 ID는 **전역 유일**, 슬래시 없음(JSON·코드 단순화).

| 상위 (`tags`) | 하위 (`tags_detail`) | 하위 설명 (프롬프트용) |
|---------------|----------------------|------------------------|
| **아웃도어** | `등산` | 산·등산로·배낭·정상 |
| | `캠핑` | 텐트·캠핑장·야영 |
| | `자연풍경` | 숲·바다·노을 등 풍경 (여행 랜드마크 X) |
| **감성카페** | `브런치카페` | 브런치·카페 식사 |
| | `로스터리카페` | 핸드드립·바리스타 |
| | `디저트카페` | **케이크·디저트·음료** (베이커리·카페 테이블 전부 여기) |
| **반려동물** | `강아지` | 강아지 주 피사체 |
| | `고양이` | 고양이 주 피사체 |
| | `반려동물산책` | 산책·목줄 |
| **홈라이프** | `실내인테리어` | 거실·침실·인테리어 (단순 벽 셀카 X) |
| | `홈요리` | 집·주방·직접 요리·홈베이킹 |
| | `휴식독서` | 독서·침대·소파·집에서 쉬는 장면 |
| **헬스/운동** | `헬스장` | 웨이트·피트니스 센터 |
| | `홈트` | 집 운동 |
| | `요가필라테스` | 요가·필라테스 |
| **스포츠** | `야구` | 야구장·응원·유니폼 |
| | `축구` | 축구장·응원 |
| | `농구` | 농구장·응원 |
| **레저** | `골프` | 골프장·스크린골프·스윙 |
| | `테니스` | 테니스·스쿼시 코트 |
| | `수영수상` | 수영·풀·해변·서핑·수상레저 |
| **맛집탐방** | `한식` | 한식·고기·찌개 |
| | `오마카세` | 오마카세·파인다이닝·일식·양식·파스타·스시 **레스토랑** |
| | `술자리펍` | **와인·칵테일·맥주·이자카야·펍·바** |
| **여행** | `국내여행` | 국내 관광 |
| | `해외여행` | 해외·공항 |
| | `관광명소` | 랜드마크 (미술관 **전시**는 `전시미술관`) |
| **문화/공연** | `전시미술관` | 미술관·전시·갤러리·미러샷 |
| | `뮤지컬연극` | 뮤지컬·연극·티켓·무대 |
| | `콘서트페스티벌` | 콘서트·페스티벌·라이브 |
| **패션/뷰티** | `OOTD` | **전신·코디가 보이는** 거리/실외 |
| | `메이크업뷰티` | 메이크업·네일·뷰티 |
| | `스트릿패션` | 트렌디·스트릿 스타일 |
| **게임/덕질** | `게임` | 게임 화면·기어 |
| | `피규어굿즈` | 굿즈·피규어 |
| | `애니웹툰` | 애니·웹툰 |

**개수:** 상위 **12** × 하위 **3** = **36**. VLM은 하위·상위 모두 **최대 2개**만 선택.

**맛집 정리.** `일식양식` 단독 하위는 제거하고 **`오마카세`**에 레스토랑 일식·양식을 포함. 카페 디저트는 **`디저트카페`**만.

---

### 2.1 코드 상수 초안 (`tag_taxonomy.py` 신설 예정)

```python
# ai-server/app/domain/tag_taxonomy.py (초안 — 아직 미구현)

PARENT_CATEGORIES: list[str] = [
    "아웃도어", "감성카페", "반려동물", "홈라이프", "헬스/운동",
    "스포츠", "레저", "맛집탐방", "여행", "문화/공연", "패션/뷰티", "게임/덕질",
]

DETAIL_TO_PARENT: dict[str, str] = {
    "등산": "아웃도어", "캠핑": "아웃도어", "자연풍경": "아웃도어",
    "브런치카페": "감성카페", "로스터리카페": "감성카페", "디저트카페": "감성카페",
    "강아지": "반려동물", "고양이": "반려동물", "반려동물산책": "반려동물",
    "실내인테리어": "홈라이프", "홈요리": "홈라이프", "휴식독서": "홈라이프",
    "헬스장": "헬스/운동", "홈트": "헬스/운동", "요가필라테스": "헬스/운동",
    "야구": "스포츠", "축구": "스포츠", "농구": "스포츠",
    "골프": "레저", "테니스": "레저", "수영수상": "레저",
    "한식": "맛집탐방", "오마카세": "맛집탐방", "술자리펍": "맛집탐방",
    "국내여행": "여행", "해외여행": "여행", "관광명소": "여행",
    "전시미술관": "문화/공연", "뮤지컬연극": "문화/공연", "콘서트페스티벌": "문화/공연",
    "OOTD": "패션/뷰티", "메이크업뷰티": "패션/뷰티", "스트릿패션": "패션/뷰티",
    "게임": "게임/덕질", "피규어굿즈": "게임/덕질", "애니웹툰": "게임/덕질",
}

DETAIL_WHITELIST: frozenset[str] = frozenset(DETAIL_TO_PARENT.keys())
MAX_DETAIL_TAGS = 2
```

**마이그레이션 (기존 데이터).** `미니멀리스트` → `홈라이프`, `음악/공연` → `문화/공연` 매핑 스크립트는 **선택** (재태깅 없으면 구 태그는 매칭에만 잔존).

---

### 2.2 산출 규칙 (서버)

```text
입력: VLM JSON {"tags_detail": ["술자리펍", "전시미술관"]}
1) tags_detail 각 원소 ∈ DETAIL_WHITELIST 아니면 drop
2) 중복 제거, len > MAX_DETAIL_TAGS 이면 앞에서부터 cap (또는 confidence 순)
3) tags = unique(DETAIL_TO_PARENT[d] for d in tags_detail)  # 상위도 최대 2개
4) tags_detail=[] 이면 tags=[] → COMPLETED 가능 (매칭 풀 제외는 기존 §6.2)
```

---

### 2.3 VLM 프롬프트 (None 클래스 · 셀카 방어)

**필수 지시 (`prompts/tag_extraction.txt` — 하위 `tags_detail` 출력).**

1. **보기를 골라야 한다는 압박 금지.** 36개 중 **명확히 맞는 것만** 0~2개. 없으면 반드시 `{"tags_detail": []}`.
2. **얼굴 클로즈업 / 하얀 벽 / 배경 없음** → 빈 배열. `OOTD`·`실내인테리어`·`미니멀` 등으로 **억지 분류 금지**.
3. **디저트 판단.** 테이블 위 케이크·커피만 보이면 → **`디저트카페`**. `디저트맛집` 태그는 **존재하지 않음**.
4. **술·이자카야.** 와인잔·바·이자카야·맥주 → **`술자리펍`**. 카페 분위기면 `감성카페` 쪽.
5. **패션 vs 홈.** 옷·코디가 **화면의 절반 이상**일 때만 `OOTD`/`스트릿패션`. 집 소파만 → `휴식독서`/`실내인테리어`.
6. **관광 vs 전시.** 박물관 **전시·미러샷** → `전시미술관`. 랜드마크·거리 → `관광명소`/`여행`.

**현행 상위 10개 모드** (`tag_extraction.txt`)에도 동일한 None·셀카 규칙을 **이미 반영** (계층 PR 전까지 오탐 완화).

**Jaccard 관점.** 사용자 A가 이미지 3장 모두 `tags=[]`면 매칭 후보 제외(기존). 한 장만 오탐 `OOTD` 들어가면 union 오염 → **빈 배열 허용이 더 안전**.

---

## 3. DB 스키마 초안

### 3.1 현행 (`app/core/db.py`)

```sql
CREATE TABLE IF NOT EXISTS user_image_tags (
  image_id      UUID PRIMARY KEY,
  user_id       UUID NOT NULL,
  image_url     VARCHAR(512) NOT NULL,
  tags          JSONB NOT NULL DEFAULT '[]'::jsonb,
  status        VARCHAR(20) NOT NULL,
  error_message TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 3.2 변경안 (스키마)

```sql
-- app/core/db.py ensure_schema (_ALTER_TAGS_DETAIL) — 기동 시 멱등 실행

ALTER TABLE user_image_tags
  ADD COLUMN IF NOT EXISTS tags_detail JSONB NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN user_image_tags.tags IS '상위 카테고리(12종) 문자열 배열. 매칭 Jaccard 입력.';
COMMENT ON COLUMN user_image_tags.tags_detail IS '하위 태그(36종) 문자열 배열. 표시·분석용. 매칭 1차 미사용.';

-- 선택: 하위 태그 GIN 인덱스 (나중에 통계/검색 시)
-- CREATE INDEX IF NOT EXISTS idx_user_image_tags_tags_detail
--   ON user_image_tags USING gin (tags_detail jsonb_path_ops);
```

**행 예시 (COMPLETED)**

```json
{
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "tags": ["감성카페", "반려동물"],
  "tags_detail": ["로스터리카페", "강아지"],
  "status": "COMPLETED"
}
```

### 3.3 `ensure_schema` 반영 위치

- `ai-server/app/core/db.py`의 `_CREATE_TABLE`에 `tags_detail` 컬럼 추가 (신규 환경).
- 기존 DB는 `ensure_schema` 기동 시 `_ALTER_TAGS_DETAIL`로 컬럼 추가 (별도 SQL 파일 없음).

### 3.4 Repository 변경 초안

**`image_tag_repo.upsert_completed`**

```python
async def upsert_completed(
    conn,
    *,
    image_id: UUID,
    user_id: UUID,
    image_url: str,
    tags: list[str],
    tags_detail: list[str] | None = None,
) -> None:
    detail_json = json.dumps(tags_detail or [], ensure_ascii=False)
    tags_json = json.dumps(tags, ensure_ascii=False)
    # INSERT ... tags, tags_detail ...
```

**`user_image_tags_read_repo.fetch_completed_tag_sets`**

- **변경 없음** — `SELECT user_id, tags` 만 유지 (매칭 호환).
- 2차에서 `tags_detail` 빈도 집계가 필요하면 별도 함수 추가.

**`upsert_pending` / `upsert_failed`**

- `tags_detail = '[]'::jsonb` 로 초기화.

---

## 4. API 스키마 초안

### 4.1 검증용 동기 API (`POST /api/v1/tag`)

**요청** — 변경 없음 (`TagRequest`).

**응답** — `TagResponse` 확장 (`app/schemas/tag.py`).

```python
class TagResponse(BaseModel):
    image_id: UUID
    user_id: UUID
    tags: list[str] = Field(
        ...,
        description="상위 카테고리(매칭용). 하위 태그에서 자동 매핑.",
        max_length=2,
    )
    tags_detail: list[str] = Field(
        default_factory=list,
        description="하위 태그(화이트리스트 36종). 최대 2개.",
        max_length=2,
    )
    elapsed_ms: int
```

**응답 JSON 예시**

```json
{
  "image_id": "a1b2c3d4-e5f6-4789-a012-345678901234",
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "tags": ["감성카페", "반려동물"],
  "tags_detail": ["로스터리카페", "강아지"],
  "elapsed_ms": 45230
}
```

**하위 호환**

- 구버전 클라이언트: `tags` 필드만 읽으면 동작.
- 신규 필드 `tags_detail`은 optional로 추가 (breaking 아님).

### 4.2 VLM 프롬프트 JSON (초안)

기존 `{"tags": [...]}` 대신 하위만 받도록 전환.

```json
{"tags_detail": ["로스터리카페"]}
```

또는 과도기(이중 저장 검증용).

```json
{
  "tags_detail": ["로스터리카페"],
  "tags": ["감성카페"]
}
```

**권장:** VLM은 `tags_detail`만 출력 → 서버가 `tags` 계산 (단일 진실 원천).

### 4.3 (선택) 택소노미 조회 API

프론트·Swagger 테스트용.

```http
GET /api/v1/tag/taxonomy
```

```json
{
  "parents": ["아웃도어", "..."],
  "details": [
    {"id": "등산", "parent": "아웃도어"},
    {"id": "캠핑", "parent": "아웃도어"}
  ],
  "max_detail_tags": 2,
  "max_parent_tags": 2
}
```

### 4.4 (선택) 사용자 태그 조회 — `ai-api-spec.md` 후보

```http
GET /api/v1/users/{user_id}/tags
```

```json
{
  "user_id": "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  "images": [
    {
      "image_id": "a1b2c3d4-...",
      "tags": ["감성카페"],
      "tags_detail": ["로스터리카페"],
      "status": "COMPLETED",
      "updated_at": "2026-05-18T12:00:00+09:00"
    }
  ]
}
```

매칭에는 **여전히 AI 워커 내부 DB 조회** (`§6` 확정 정책 유지).

---

## 5. RabbitMQ / 워커

- 메시지 body 변경 **없음** (`image_id`, `user_id`, `image_url`만).
- 워커는 `run_tag_pipeline_with_db` → `TagService.analyze` 결과를 `upsert_completed(..., tags=..., tags_detail=...)` 로 저장.

---

## 6. 매칭 (`matching_service`)

| 항목 | 1차 (이 초안) | 2차 (선택) |
|------|----------------|------------|
| 입력 | `tags` 합집합 + Jaccard | 동일 |
| `tags_detail` | 미사용 | 하위 일치 가중치, 또는 상위만 유지 |
| `debug_tags` | 상위 `CATEGORIES` 빈도 | `tags_detail` 상위 N개 추가 필드 |

`ai-matching-api-spec.md`의 `groups[].debug_tags`는 **상위 문자열만** 유지해도 계약 위반 없음.

---

## 7. 구현 PR 분리 제안

| PR | 내용 |
|----|------|
| **A** | `tag_taxonomy.py` + 마이그레이션 `tags_detail` + repo/DB |
| **B** | 프롬프트 하위 36종 + None 클래스 + VLM `tags_detail` + `tags` 자동 매핑 |
| **C** | `TagResponse` / Swagger 예시 + (선택) `GET /taxonomy` |
| **D** | 기존 행 backfill 없음 (재태깅은 이미지 재등록·수동 `/tag`만) |

---

## 8. 체크리스트 (합의 시)

- [ ] 하위 36·상위 12 기획 컨펌 (`홈라이프` 명칭, `맛집탐방` 3하위, `레저` vs `아웃도어` 경계)
- [x] `matching_service`·`tag_taxonomy.PARENT_CATEGORIES` **12상위** (`미니멀리스트`→`홈라이프`, `음악/공연`→`문화/공연`)
- [ ] 기존 `미니멀리스트`/`음악/공연` DB 행 마이그레이션 여부
- [ ] `tags_detail` 컬럼 마이그레이션 운영 일정
- [ ] 매칭은 `tags`만 사용한다는 팀 공유
- [ ] `ai-api-spec.md` §5 응답 예시·§7 화이트리스트 갱신

---

## 9. 변경 로그

- 2026-05-18: 초안 작성 (하위 30, `tags`/`tags_detail` DB·API).
- 2026-05-18: **`스포츠`**(야구·축구·농구) 추가.
- 2026-05-18: **v2** — `디저트맛집`·`미니멀리스트` 제거, `홈라이프`·`문화/공연`·`레저`·`오마카세`·`술자리펍`·골프/테니스/수영, None 클래스(셀카) §2.3. **12×36**.
