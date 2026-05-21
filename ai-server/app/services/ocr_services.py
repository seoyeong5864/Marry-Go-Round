# 신분증 YOLO 영역 검출 + PaddleOCR 인식 파이프라인
from __future__ import annotations

import base64
import os

import cv2
import numpy as np
from paddleocr import PaddleOCR
from ultralytics import YOLO

from app.core.config import get_settings
from app.services.ocr_postprocess import (
    clean_name,
    id_number_back_mask_rect,
    is_valid_korean_name,
    mask_id_number,
)
from app.utils.logger import logger

YOLO_MODEL_PATH = r"app/assets/ocr_model/weights/best.pt"
YOLO_MODEL = YOLO(YOLO_MODEL_PATH)
OCR_ENGINE = PaddleOCR(lang="korean", use_gpu=False, show_log=False)

_DEBUG_ENVS = frozenset({"local", "dev", "test"})


def _apply_back_id_masks(
    img: np.ndarray, regions: list[tuple[int, int, int, int, str]]
) -> None:
    for x1, y1, x2, y2, raw_text in regions:
        mx1, my1, mx2, my2 = id_number_back_mask_rect(
            x1, y1, x2, y2, raw_text=raw_text
        )
        cv2.rectangle(img, (mx1, my1), (mx2, my2), (0, 0, 0), thickness=-1)


def _encode_jpeg_base64(img: np.ndarray) -> str:
    ok, buf = cv2.imencode(".jpg", img, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
    if not ok:
        return ""
    return base64.b64encode(buf.tobytes()).decode("ascii")


def _ocr_debug_enabled() -> bool:
    env = os.getenv("APP_ENV")
    if env:
        return env in _DEBUG_ENVS
    return get_settings().app_env in _DEBUG_ENVS


def run_ocr(image_bytes: bytes) -> dict | None:
    debug: dict[str, str] = {}
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            logger.error("이미지 없음")
            return None

        results = YOLO_MODEL.predict(source=img, conf=0.5, imgsz=1024, verbose=False)
        extracted_data: dict[str, str] = {"name": "", "birthday": "", "sex": ""}
        id_number_regions: list[tuple[int, int, int, int, str]] = []

        for r in results:
            for box in r.boxes:
                cls_name = YOLO_MODEL.names[int(box.cls[0])]
                if cls_name not in ("name", "id_number"):
                    continue

                x1, y1, x2, y2 = map(int, box.xyxy[0].tolist())
                crop = img[y1:y2, x1:x2]
                ocr_res = OCR_ENGINE.ocr(crop, cls=False)
                raw_text = ""
                if ocr_res and ocr_res[0]:
                    raw_text = "".join(line[1][0] for line in ocr_res[0])
                elif cls_name == "id_number":
                    id_number_regions.append((x1, y1, x2, y2, ""))
                    continue

                if cls_name == "name":
                    if not raw_text:
                        continue
                    if _ocr_debug_enabled():
                        debug["raw_name_ocr"] = raw_text
                    cleaned = clean_name(raw_text)
                    if is_valid_korean_name(cleaned):
                        extracted_data["name"] = cleaned
                    else:
                        logger.warning(
                            "이름 후처리 실패 raw=%r cleaned=%r",
                            raw_text,
                            cleaned,
                        )

                elif cls_name == "id_number":
                    id_number_regions.append((x1, y1, x2, y2, raw_text))
                    if _ocr_debug_enabled():
                        debug["raw_id_number_ocr"] = raw_text
                    birth, sex = mask_id_number(raw_text)
                    extracted_data["birthday"] = birth
                    extracted_data["sex"] = sex

        if id_number_regions:
            masked_img = img.copy()
            _apply_back_id_masks(masked_img, id_number_regions)
            encoded = _encode_jpeg_base64(masked_img)
            if encoded:
                extracted_data["masked_image_base64"] = encoded

        if _ocr_debug_enabled() and debug:
            extracted_data["_debug"] = debug

        return extracted_data
    except Exception:
        logger.exception("OCR 파이프라인 오류")
        return None
