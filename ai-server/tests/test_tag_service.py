# 태그 정규화/프롬프트 빌더 단위 테스트
from __future__ import annotations

from app.services.tag_service import CATEGORIES, MAX_TAGS, build_prompt, normalize_tags


def test_normalize_keeps_only_whitelisted_tags():
    raw = {"tags": ["감성카페", "외계인", "반려동물"]}
    assert normalize_tags(raw) == ["감성카페", "반려동물"]


def test_normalize_trims_whitespace():
    raw = {"tags": [" 감성카페 ", "반려동물"]}
    assert normalize_tags(raw) == ["감성카페", "반려동물"]


def test_normalize_dedupes_preserving_order():
    raw = {"tags": ["감성카페", "감성카페", "반려동물"]}
    assert normalize_tags(raw) == ["감성카페", "반려동물"]


def test_normalize_caps_at_max_tags():
    raw = {"tags": ["감성카페", "반려동물", "여행", "음악/공연", "패션/뷰티"]}
    result = normalize_tags(raw)
    assert len(result) == MAX_TAGS
    assert result == ["감성카페", "반려동물", "여행"]


def test_normalize_returns_empty_for_bad_input():
    assert normalize_tags(None) == []
    assert normalize_tags({}) == []
    assert normalize_tags({"tags": None}) == []
    assert normalize_tags({"tags": "감성카페"}) == []
    assert normalize_tags({"tags": [123, None, {}]}) == []


def test_build_prompt_contains_all_categories():
    prompt = build_prompt()
    for cat in CATEGORIES:
        assert cat in prompt
    assert "JSON" in prompt
