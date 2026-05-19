# 상·하위 태그 화이트리스트, 매핑, 정규화 (Docs/ai-tag-hierarchy-draft.md v2)
from __future__ import annotations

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
    "여행",
    "문화/공연",
    "패션/뷰티",
    "게임/덕질",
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
}

DETAIL_WHITELIST: frozenset[str] = frozenset(DETAIL_TO_PARENT.keys())
PARENT_SET: frozenset[str] = frozenset(PARENT_CATEGORIES)

MAX_DETAIL_TAGS = 2
MAX_PARENT_TAGS = 2

LEGACY_PARENT_ALIASES: dict[str, str] = {
    "미니멀리스트": "홈라이프",
    "음악/공연": "문화/공연",
}

DETAIL_GUIDE: dict[str, str] = {
    "등산": "산·등산로·배낭·정상",
    "캠핑": "텐트·캠핑장·야영",
    "자연풍경": "숲·바다·노을 등 풍경 (여행 랜드마크 X)",
    "브런치카페": "브런치·카페 식사",
    "로스터리카페": "핸드드립·바리스타",
    "디저트카페": "케이크·디저트·음료 (카페 테이블)",
    "강아지": "강아지가 주 피사체",
    "고양이": "고양이가 주 피사체",
    "반려동물산책": "산책·목줄",
    "실내인테리어": "집 거실·침실·인테리어 (PC방·카페·오피스·셀카 X)",
    "홈요리": "집·주방·요리·홈베이킹",
    "휴식독서": "집에서 독서·소파·침대 휴식 (게임·PC방 X)",
    "헬스장": "웨이트·피트니스 센터",
    "홈트": "집에서 운동",
    "요가필라테스": "요가·필라테스",
    "야구": "야구장·응원·유니폼",
    "축구": "축구장·응원",
    "농구": "농구장·응원",
    "골프": "골프장·스크린골프·스윙",
    "테니스": "테니스·스쿼시 코트",
    "수영수상": "수영·풀·해변·서핑",
    "한식": "한식·고기·찌개",
    "오마카세": "오마카세·파인다이닝·일식·양식 레스토랑",
    "술자리펍": "와인·칵테일·맥주·이자카야·펍·바",
    "국내여행": "국내 관광",
    "해외여행": "해외·공항",
    "관광명소": "랜드마크 (전시는 전시미술관)",
    "전시미술관": "미술관·전시·갤러리·미러샷",
    "뮤지컬연극": "뮤지컬·연극·티켓·무대",
    "콘서트페스티벌": "콘서트·페스티벌·라이브",
    "OOTD": "전신·코디가 보이는 장면",
    "메이크업뷰티": "메이크업·네일·뷰티",
    "스트릿패션": "트렌디·스트릿 스타일",
    "게임": "게임 UI·PC/콘솔·PC방·헤드셋·키보드·마우스 플레이",
    "피규어굿즈": "굿즈·피규어",
    "애니웹툰": "애니·웹툰",
}


def normalize_parent_tag(tag: str) -> str | None:
    cleaned = tag.strip()
    if cleaned in PARENT_SET:
        return cleaned
    return LEGACY_PARENT_ALIASES.get(cleaned)


def normalize_tags_detail(raw: Any) -> list[str]:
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
        detail = item.strip()
        if detail in DETAIL_WHITELIST and detail not in seen:
            result.append(detail)
            seen.add(detail)
            if len(result) >= MAX_DETAIL_TAGS:
                break
    return result


def analyze_vlm_response(raw: Any) -> tuple[list[str], list[str]]:
    """VLM JSON -> (상위 tags, 하위 tags_detail)."""
    tags_detail = normalize_tags_detail(raw)
    tags = parents_from_details(tags_detail)
    return tags, tags_detail


def parents_from_details(details: list[str]) -> list[str]:
    parents: list[str] = []
    seen: set[str] = set()
    for detail in details:
        parent = DETAIL_TO_PARENT.get(detail)
        if parent and parent not in seen:
            parents.append(parent)
            seen.add(parent)
            if len(parents) >= MAX_PARENT_TAGS:
                break
    return parents


def build_detail_guide_lines() -> str:
    lines: list[str] = []
    current_parent: str | None = None
    for detail, parent in sorted(DETAIL_TO_PARENT.items(), key=lambda x: (x[1], x[0])):
        if parent != current_parent:
            current_parent = parent
            lines.append(f"\n### {parent}")
        desc = DETAIL_GUIDE.get(detail, "")
        lines.append(f"- `{detail}`: {desc}")
    return "\n".join(lines).strip()
