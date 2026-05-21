# tag_taxonomy 정규화·상위 매핑 단위 테스트
from app.domain.tag_taxonomy import (
    DETAIL_TAG_MAX_LEN,
    KNOWN_DETAIL_TAGS,
    PARENT_CATEGORIES,
    analyze_vlm_response,
    infer_parent_for_detail,
    parents_from_details,
    resolve_parent_tags,
    sanitize_detail_tag,
)


def test_food_detail_maps_to_food_parent():
    tags, details = analyze_vlm_response({"tags_detail": ["음식사진", "일식양식"]})
    assert details == ["음식사진", "일식양식"]
    assert tags == ["푸드/요리"]


def test_freeform_detail_infers_parent():
    assert infer_parent_for_detail("파스타") == "푸드/요리"
    assert infer_parent_for_detail("낚시") == "레저"
    assert infer_parent_for_detail("PC방") == "게임/덕질"

    tags, details = analyze_vlm_response({"tags_detail": ["낚시", "베이킹"]})
    assert details == ["낚시", "베이킹"]
    assert tags == ["레저", "푸드/요리"]


def test_mixed_known_and_freeform():
    tags, details = analyze_vlm_response({"tags_detail": ["등산", "풍경사진"]})
    assert details == ["등산", "풍경사진"]
    assert tags == ["아웃도어"]


def test_legacy_parent_alias():
    from app.domain.tag_taxonomy import normalize_parent_tag

    assert normalize_parent_tag("미니멀리스트") == "홈라이프"


def test_sanitize_rejects_parent_name_and_too_long():
    assert sanitize_detail_tag("맛집탐방") is None
    assert sanitize_detail_tag("a" * (DETAIL_TAG_MAX_LEN + 5)) == "a" * DETAIL_TAG_MAX_LEN


def test_resolve_parent_tags_vlm_first():
    tags = resolve_parent_tags(
        ["풍경사진"],
        {"tags": ["여행", "잘못된상위"]},
    )
    assert "여행" in tags


def test_resolve_parent_tags_fallback_to_rules():
    tags = resolve_parent_tags(["낚시"], {"tags": []})
    assert tags == ["레저"]


def test_taxonomy_sizes():
    assert len(KNOWN_DETAIL_TAGS) == 45
    assert len(PARENT_CATEGORIES) == 15
    assert parents_from_details(["한식", "음식사진"]) == ["맛집탐방", "푸드/요리"]
