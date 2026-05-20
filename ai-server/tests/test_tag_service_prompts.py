# 2단 태깅 프롬프트 조립 테스트
import json

from app.services.tag_service import build_detail_prompt, build_parent_prompt


def test_detail_prompt_is_vision_only():
    prompt = build_detail_prompt()
    assert "{max_detail_tags}" not in prompt
    assert "tags_detail" in prompt
    assert "tags 필드 금지" in prompt
    assert "아웃도어" not in prompt


def test_parent_prompt_includes_details():
    prompt = build_parent_prompt(["파스타", "외식"])
    assert json.dumps(["파스타", "외식"], ensure_ascii=False) in prompt
    assert "아웃도어" in prompt
    assert "이미지는 보지 않는다" in prompt
