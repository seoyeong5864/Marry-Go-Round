# 이미지 URL을 다운로드해 VLM 입력용 base64 JPEG로 변환
from __future__ import annotations

import base64
import io

import httpx
from PIL import Image


class ImageLoadError(Exception):
    """이미지 다운로드/디코딩 실패."""


async def load_image_as_base64(
    image_url: str,
    *,
    download_timeout_sec: int,
    max_edge_px: int,
    jpeg_quality: int = 85,
) -> str:
    """URL에서 이미지를 받아 긴 변 기준으로 리사이즈한 뒤 base64 JPEG 문자열로 반환."""
    try:
        async with httpx.AsyncClient(
            timeout=download_timeout_sec,
            follow_redirects=True,
        ) as client:
            resp = await client.get(image_url)
            resp.raise_for_status()
            raw = resp.content
    except httpx.HTTPError as e:
        raise ImageLoadError(f"Download failed: {e}") from e

    try:
        with Image.open(io.BytesIO(raw)) as img:
            img = img.convert("RGB")
            img.thumbnail((max_edge_px, max_edge_px))
            buf = io.BytesIO()
            img.save(buf, format="JPEG", quality=jpeg_quality)
            encoded = buf.getvalue()
    except Exception as e:
        raise ImageLoadError(f"Decode/resize failed: {e}") from e

    return base64.b64encode(encoded).decode("ascii")
