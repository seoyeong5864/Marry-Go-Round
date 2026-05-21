# 상위 카테고리·알려진 하위 태그 매핑, VLM 자유 생성 디테일 정규화
from __future__ import annotations

import re
from typing import Any

PARENT_CATEGORIES: list[str] = [
    "아웃도어",
    "감성카페",
    "반려동물",
    "홈라이프",
    "헬스/운동",
    "스포츠",
    "레저",
    "맛집탐방",
    "푸드/요리",
    "여행",
    "문화/공연",
    "패션/뷰티",
    "게임/덕질",
    "일상/모임",
    "취미/창작",
]

DETAIL_TO_PARENT: dict[str, str] = {
    "등산": "아웃도어",
    "캠핑": "아웃도어",
    "자연풍경": "아웃도어",
    "브런치카페": "감성카페",
    "로스터리카페": "감성카페",
    "디저트카페": "감성카페",
    "강아지": "반려동물",
    "고양이": "반려동물",
    "반려동물산책": "반려동물",
    "실내인테리어": "홈라이프",
    "홈요리": "홈라이프",
    "휴식독서": "홈라이프",
    "헬스장": "헬스/운동",
    "홈트": "헬스/운동",
    "요가필라테스": "헬스/운동",
    "야구": "스포츠",
    "축구": "스포츠",
    "농구": "스포츠",
    "골프": "레저",
    "테니스": "레저",
    "수영수상": "레저",
    "한식": "맛집탐방",
    "오마카세": "맛집탐방",
    "술자리펍": "맛집탐방",
    "음식사진": "푸드/요리",
    "일식양식": "푸드/요리",
    "분식야식": "푸드/요리",
    "국내여행": "여행",
    "해외여행": "여행",
    "관광명소": "여행",
    "전시미술관": "문화/공연",
    "뮤지컬연극": "문화/공연",
    "콘서트페스티벌": "문화/공연",
    "OOTD": "패션/뷰티",
    "메이크업뷰티": "패션/뷰티",
    "스트릿패션": "패션/뷰티",
    "게임": "게임/덕질",
    "피규어굿즈": "게임/덕질",
    "애니웹툰": "게임/덕질",
    "친구모임": "일상/모임",
    "거리일상": "일상/모임",
    "카페작업": "일상/모임",
    "음악감상": "취미/창작",
    "영화관람": "취미/창작",
    "사진촬영": "취미/창작",
}

KNOWN_DETAIL_TAGS: frozenset[str] = frozenset(DETAIL_TO_PARENT.keys())
# 하위 호환
DETAIL_WHITELIST = KNOWN_DETAIL_TAGS
PARENT_SET: frozenset[str] = frozenset(PARENT_CATEGORIES)

MAX_DETAIL_TAGS = 3
MAX_PARENT_TAGS = 2
DETAIL_TAG_MAX_LEN = 16

_DETAIL_INVALID_RE = re.compile(r'[\s{}\[\]"\\/<>]+')

LEGACY_PARENT_ALIASES: dict[str, str] = {
    "미니멀리스트": "홈라이프",
    "음악/공연": "문화/공연",
}

# 자유 생성 디테일 -> 상위 추론용 키워드 (부분 문자열 매칭)
PARENT_KEYWORDS: dict[str, tuple[str, ...]] = {
    "아웃도어": (
        "등산", "산", "캠핑", "텐트", "트레킹", "하이킹", "백패킹", "풍경", "숲", "바다", "해변",
        "노을", "계곡", "폭포", "자연",
    ),
    "감성카페": (
        "카페", "커피", "라떼", "에스프레소", "아메리카노", "로스터리", "바리스타", "브런치",
        "디저트카페", "카페디저트", "베이커리",
    ),
    "반려동물": ("강아지", "고양이", "반려", "펫", "산책", "목줄", "멍냥"),
    "홈라이프": (
        "집", "홈", "인테리어", "거실", "침실", "주방", "홈쿡", "홈요리", "홈베이킹", "독서",
        "소파", "침대", "휴식", "집들이",
    ),
    "헬스/운동": (
        "헬스", "웨이트", "피트니스", "운동", "홈트", "요가", "필라테스", "크로스핏", "근력",
        "러닝", "조깅", "마라톤",
    ),
    "스포츠": ("야구", "축구", "농구", "응원", "경기장", "유니폼", "스포츠"),
    "레저": (
        "골프", "테니스", "수영", "서핑", "스키", "보드", "낚시", "볼링", "당구", "클라이밍",
        "자전거", "라이딩", "스쿼시", "배드민턴", "탁구",
    ),
    "맛집탐방": (
        "맛집", "외식", "식당", "레스토랑", "오마카세", "파인", "이자카야", "펍", "바",
        "술", "와인", "맥주", "칵테일", "고기집", "삼겹살", "회", "한식당",
    ),
    "푸드/요리": (
        "음식", "요리", "식사", "밥", "반찬", "고기", "찌개", "국", "밥상", "파스타", "피자",
        "치킨", "라면", "떡볶이", "초밥", "스시", "라멘", "버거", "타코", "샐러드", "베이킹",
        "디저트", "케이크", "한식", "양식", "일식", "분식", "야식", "배달", "도시락",
    ),
    "여행": ("여행", "관광", "랜드마크", "공항", "호텔", "리조트", "해외", "국내여행", "풀빌라"),
    "문화/공연": (
        "전시", "미술관", "갤러리", "박물관", "뮤지컬", "연극", "공연", "콘서트", "페스티벌",
        "라이브", "영화관", "극장",
    ),
    "패션/뷰티": (
        "OOTD", "코디", "패션", "옷", "스타일", "스트릿", "메이크업", "뷰티", "네일", "화장",
    ),
    "게임/덕질": (
        "게임", "PC방", "콘솔", "스팀", "롤", "피규어", "굿즈", "애니", "웹툰", "덕질", "피규어",
    ),
    "일상/모임": ("친구", "모임", "일상", "거리", "산책", "동네", "소셜", "파티"),
    "취미/창작": (
        "음악", "악기", "기타", "피아노", "드럼", "작곡", "사진", "촬영", "필름", "그림", "드로잉",
        "만화", "글쓰기",
    ),
}

# 자유 태그 -> 사전 등록 디테일(상위는 infer 시 해결)
DETAIL_ALIASES: dict[str, str] = {
    "파스타": "일식양식",
    "피자": "일식양식",
    "치킨": "분식야식",
    "라면": "분식야식",
    "홈쿡": "홈요리",
    "베이킹": "음식사진",
    "카페디저트": "디저트카페",
    "전시회": "전시미술관",
    "PC방": "게임",
    "이탈리안": "일식양식",
    "외식": "음식사진",
}

DETAIL_GUIDE: dict[str, str] = {
    "등산": "산·등산로·배낭·정상",
    "캠핑": "텐트·캠핑장·야영",
    "자연풍경": "숲·바다·노을 등 풍경 (여행 랜드마크 X)",
    "브런치카페": "브런치·카페 식사·야외 테라스",
    "로스터리카페": "핸드드립·바리스타·원두",
    "디저트카페": "케이크·디저트·라떼·카페 테이블 음료",
    "강아지": "강아지가 주 피사체",
    "고양이": "고양이가 주 피사체",
    "반려동물산책": "산책·목줄",
    "실내인테리어": "집 거실·침실·인테리어 (단순 벽 셀카 X)",
    "홈요리": "집·주방·직접 요리·홈밥상",
    "휴식독서": "집에서 독서·소파·침대 휴식",
    "헬스장": "웨이트·피트니스 센터",
    "홈트": "집에서 운동",
    "요가필라테스": "요가·필라테스",
    "야구": "야구장·응원·유니폼",
    "축구": "축구장·응원",
    "농구": "농구장·응원",
    "골프": "골프장·스크린골프·스윙",
    "테니스": "테니스·스쿼시 코트",
    "수영수상": "수영·풀·해변·서핑",
    "한식": "한식·고기·찌개·백반·한식당",
    "오마카세": "오마카세·파인다이닝·고급 코스",
    "술자리펍": "와인·칵테일·맥주·이자카야·펍·바",
    "음식사진": "식당·집·배달 **음식이 주 피사체** (세부 장르 불명확할 때)",
    "일식양식": "초밥·라멘·파스타·피자·버거·브런치 플레이트·양식·일식 일반",
    "분식야식": "치킨·떡볶이·라면·포장·야식·분식",
    "국내여행": "국내 관광",
    "해외여행": "해외·공항",
    "관광명소": "랜드마크 (전시는 전시미술관)",
    "전시미술관": "미술관·전시·갤러리·미러샷",
    "뮤지컬연극": "뮤지컬·연극·티켓·무대",
    "콘서트페스티벌": "콘서트·페스티벌·라이브",
    "OOTD": "전신·코디·옷이 잘 보이는 장면",
    "메이크업뷰티": "메이크업·네일·뷰티",
    "스트릿패션": "트렌디·스트릿 스타일",
    "게임": "게임 UI·PC/콘솔·PC방·헤드셋",
    "피규어굿즈": "굿즈·피규어",
    "애니웹툰": "애니·웹툰",
    "친구모임": "2명 이상 친목·식사·술·파티",
    "거리일상": "거리·동네·일상 외출 스냅 (전시 코디 없어도 OK)",
    "카페작업": "카페에서 노트북·공부·작업",
    "음악감상": "이어폰·헤드폰·LP·악기 연주",
    "영화관람": "영화관·극장·팝콘·상영",
    "사진촬영": "카메라·필름·촬영 장비가 보이는 취미",
}


def normalize_parent_tag(tag: str) -> str | None:
    cleaned = tag.strip()
    if cleaned in PARENT_SET:
        return cleaned
    return LEGACY_PARENT_ALIASES.get(cleaned)


def _normalize_for_match(text: str) -> str:
    return text.replace(" ", "").strip()


def _score_parent_by_keywords(norm_detail: str) -> str | None:
    """디테일 문자열 안에 키워드가 포함될 때만 점수 (역방향 부분매칭으로 오탐 방지)."""
    best_parent: str | None = None
    best_score = 0
    for parent, keywords in PARENT_KEYWORDS.items():
        score = 0
        for kw in keywords:
            k = _normalize_for_match(kw)
            if len(k) < 2:
                continue
            if k in norm_detail:
                score += len(k)
        if score > best_score:
            best_score = score
            best_parent = parent
    return best_parent if best_score >= 2 else None


def infer_parent_for_detail(detail: str) -> str | None:
    """디테일 태그 하나에 대한 상위 카테고리 추론 (정확·유사·키워드 순)."""
    if detail in DETAIL_TO_PARENT:
        return DETAIL_TO_PARENT[detail]

    alias_target = DETAIL_ALIASES.get(detail)
    if alias_target and alias_target in DETAIL_TO_PARENT:
        return DETAIL_TO_PARENT[alias_target]

    norm = _normalize_for_match(detail)
    if not norm:
        return None

    best_known: str | None = None
    best_len = 0
    for known in sorted(KNOWN_DETAIL_TAGS, key=len, reverse=True):
        k_norm = _normalize_for_match(known)
        if len(k_norm) < 2:
            continue
        if k_norm in norm or norm in k_norm:
            if len(k_norm) > best_len:
                best_known = known
                best_len = len(k_norm)
    if best_known:
        return DETAIL_TO_PARENT[best_known]

    return _score_parent_by_keywords(norm)


def normalize_vlm_parent_hints(raw: Any) -> list[str]:
    """VLM이 선택적으로 준 상위 tags (화이트리스트 검증)."""
    if not isinstance(raw, dict):
        return []
    candidates = raw.get("tags")
    if not isinstance(candidates, list):
        return []

    result: list[str] = []
    seen: set[str] = set()
    for item in candidates:
        if not isinstance(item, str):
            continue
        parent = normalize_parent_tag(item)
        if parent and parent not in seen:
            result.append(parent)
            seen.add(parent)
            if len(result) >= MAX_PARENT_TAGS:
                break
    return result


def sanitize_detail_tag(raw: str) -> str | None:
    """VLM이 만든 디테일 태그 정제. None이면 저장하지 않음."""
    detail = raw.strip()
    if not detail:
        return None
    detail = _DETAIL_INVALID_RE.sub("", detail)
    if not detail:
        return None
    if len(detail) > DETAIL_TAG_MAX_LEN:
        detail = detail[:DETAIL_TAG_MAX_LEN]
    if detail in PARENT_SET:
        return None
    return detail


def normalize_tags_detail(raw: Any) -> list[str]:
    """VLM JSON -> 자유 생성 디테일 태그 목록 (알려진 태그·신규 태그 모두 허용)."""
    if not isinstance(raw, dict):
        return []
    candidates = raw.get("tags_detail")
    if not isinstance(candidates, list):
        return []

    result: list[str] = []
    seen: set[str] = set()
    for item in candidates:
        if not isinstance(item, str):
            continue
        detail = sanitize_detail_tag(item)
        if not detail or detail in seen:
            continue
        result.append(detail)
        seen.add(detail)
        if len(result) >= MAX_DETAIL_TAGS:
            break
    return result


def resolve_parent_tags(tags_detail: list[str], vlm_parent_raw: Any | None = None) -> list[str]:
    """2단 결과 + 키워드 추론으로 상위 tags 확정. VLM 상위 우선, 비면 규칙 기반만."""
    vlm_parents = normalize_vlm_parent_hints(vlm_parent_raw or {})
    rule_parents = parents_from_details(tags_detail)
    if vlm_parents:
        return merge_parent_tags(vlm_parents, rule_parents)
    return rule_parents


def analyze_vlm_response(raw: Any) -> tuple[list[str], list[str]]:
    """단일 JSON 응답 호환 (tags_detail + 선택 tags). 2단 파이프라인에서는 resolve_parent_tags 사용."""
    tags_detail = normalize_tags_detail(raw)
    tags = resolve_parent_tags(tags_detail, raw)
    return tags, tags_detail


def merge_parent_tags(*groups: list[str]) -> list[str]:
    merged: list[str] = []
    seen: set[str] = set()
    for group in groups:
        for parent in group:
            if parent not in seen:
                merged.append(parent)
                seen.add(parent)
                if len(merged) >= MAX_PARENT_TAGS:
                    return merged
    return merged


def parents_from_details(details: list[str]) -> list[str]:
    parents: list[str] = []
    seen: set[str] = set()
    for detail in details:
        parent = infer_parent_for_detail(detail)
        if parent and parent not in seen:
            parents.append(parent)
            seen.add(parent)
            if len(parents) >= MAX_PARENT_TAGS:
                break
    return parents


PARENT_SUMMARIES: dict[str, str] = {
    "아웃도어": "등산·캠핑·자연·풍경·트레킹",
    "감성카페": "카페·커피·브런치·디저트·베이커리",
    "반려동물": "강아지·고양이·반려·산책",
    "홈라이프": "집·인테리어·홈쿡·독서·휴식",
    "헬스/운동": "헬스·웨이트·요가·러닝·홈트",
    "스포츠": "야구·축구·농구·경기 관람·응원",
    "레저": "골프·테니스·수영·낚시·볼링·라이딩",
    "맛집탐방": "맛집·외식·고기·오마카세·술자리·펍",
    "푸드/요리": "음식·요리·파스타·치킨·분식·베이킹",
    "여행": "국내·해외·관광·랜드마크·호텔",
    "문화/공연": "전시·미술·뮤지컬·연극·콘서트·영화",
    "패션/뷰티": "OOTD·코디·패션·메이크업·네일",
    "게임/덕질": "게임·PC방·굿즈·피규어·애니",
    "일상/모임": "친구·모임·일상·거리·소셜",
    "취미/창작": "음악·악기·사진·그림·창작",
}


def build_parent_guide_lines() -> str:
    """2단 상위 매핑 프롬프트용 카테고리 설명."""
    lines: list[str] = []
    for parent in PARENT_CATEGORIES:
        summary = PARENT_SUMMARIES.get(parent, "")
        lines.append(f"- `{parent}`: {summary}")
    return "\n".join(lines)


def build_detail_guide_lines() -> str:
    """레거시 단일 프롬프트용 (2단 1차에서는 미사용)."""
    return build_parent_guide_lines()
