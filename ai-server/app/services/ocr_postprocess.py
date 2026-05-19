# 신분증 OCR 텍스트 후처리 (이름·주민번호 파싱)
from __future__ import annotations

import re

_NAME_LEN_MIN = 2
_NAME_LEN_MAX = 4
_PAREN_OPEN = r"[\(（\[【]"
_PAREN_CLOSE = r"[\)）\]】]"


def clean_name(text: str) -> str:
    """
    주민등록증 이름 줄 후처리.
    - 한글(한자) 형식이면 괄호 밖 한글만 사용
    - 한글(한글) 중복·이어붙인 반복(강정조강정조) 제거
    """
    if not text:
        return ""

    compact = re.sub(r"\s+", "", text.strip())
    if not compact:
        return ""

    paren_match = re.match(
        rf"^([가-힣]{{{_NAME_LEN_MIN},{_NAME_LEN_MAX}}}){_PAREN_OPEN}.*{_PAREN_CLOSE}",
        compact,
    )
    if paren_match:
        return paren_match.group(1)

    segments = re.findall(r"[가-힣]+", compact)
    if not segments:
        return ""

    candidates = [s for s in segments if _NAME_LEN_MIN <= len(s) <= _NAME_LEN_MAX]
    if not candidates:
        candidates = [_dedupe_repeated_name(segments[0])]
        if _NAME_LEN_MIN <= len(candidates[0]) <= _NAME_LEN_MAX:
            return candidates[0]
        return ""

    if len(candidates) == 1:
        return candidates[0]

    if len(set(candidates)) == 1:
        return candidates[0]

    return candidates[0]


def _dedupe_repeated_name(name: str) -> str:
    if len(name) >= _NAME_LEN_MIN * 2 and len(name) % 2 == 0:
        half = len(name) // 2
        if name[:half] == name[half:]:
            return name[:half]
    return name


def is_valid_korean_name(name: str) -> bool:
    return bool(re.fullmatch(rf"[가-힣]{{{_NAME_LEN_MIN},{_NAME_LEN_MAX}}}", name or ""))


def parse_resident_number(text: str) -> tuple[str, str]:
    """
    주민등록번호 OCR 텍스트에서 (생년월일 YYMMDD, 성별 코드 '1'|'2') 추출.
    성별은 뒤 7자리 첫 숫자 기준 홀수→1(남), 짝수→2(여).
    """
    if not text:
        return ("", "")

    normalized = (
        text.upper()
        .replace("O", "0")
        .replace("o", "0")
        .replace(" ", "")
        .replace(",", "")
        .replace(".", "")
    )

    match = re.search(r"(\d{6})[-\s]?(\d{1,7})", normalized)
    if match:
        birth = match.group(1)
        gender_digit = match.group(2)[0]
    else:
        digits = re.sub(r"\D", "", normalized)
        if len(digits) < 7:
            return ("", "")
        birth = digits[:6]
        gender_digit = digits[6]

    if len(birth) != 6 or not birth.isdigit() or not gender_digit.isdigit():
        return ("", "")

    sex = "1" if int(gender_digit) % 2 == 1 else "2"
    return (birth, sex)


def mask_id_number(text: str) -> tuple[str, str]:
    """기존 API 호환: (birthday YYMMDD, sex '1'|'2')."""
    return parse_resident_number(text)


# 앞 6자리(YYMMDD) + 구분 + 뒤 7자리 기준, 뒷자리 영역 비율
_ID_BACK_START_RATIO = 6 / 13


def id_number_back_mask_rect(
    x1: int,
    y1: int,
    x2: int,
    y2: int,
    *,
    raw_text: str = "",
    padding_ratio: float = 0.05,
) -> tuple[int, int, int, int]:
    """
    YOLO id_number 박스에서 주민번호 뒷 7자리에 해당하는 픽셀 영역 (x1,y1,x2,y2).
    OCR 텍스트에 하이픈이 있으면 그 직후부터 마스킹, 없으면 6/13 비율을 쓴다.
    """
    width = max(x2 - x1, 1)
    height = max(y2 - y1, 1)
    normalized = re.sub(r"\s+", "", raw_text or "")

    if "-" in normalized:
        split_at = normalized.index("-") + 1
        ratio = split_at / max(len(normalized), 1)
    else:
        ratio = _ID_BACK_START_RATIO

    mask_x1 = x1 + int(width * min(max(ratio, 0.35), 0.85))
    pad_y = int(height * padding_ratio)
    return (mask_x1, y1 + pad_y, x2, y2 - pad_y)
