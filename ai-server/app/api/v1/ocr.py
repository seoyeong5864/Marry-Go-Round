# 신분증 이미지 OCR 라우터 (이름/생년월일/성별 추출)
from __future__ import annotations

from fastapi import APIRouter, File, UploadFile
from fastapi.responses import JSONResponse

from app.services.ocr_services import run_ocr
from app.utils.logger import logger

router = APIRouter()


@router.post("/ocr", summary="신분증 OCR 정보 추출")
async def extract_id_info(idCardImage: UploadFile = File(...)):
    try:
        contents = await idCardImage.read()
        result = run_ocr(contents)

        if result is None:
            logger.error("인식 결과가 없거나 실패함")
            return JSONResponse(
                status_code=400,
                content={
                    "status_code": 400,
                    "message": "인식 결과가 없거나 실패함",
                },
            )

        missing_fields = [
            k
            for k, v in result.items()
            if k not in ("_debug", "masked_image_base64") and not v
        ]
        if missing_fields:
            error_msg = f"OCR 인식 실패 (누락된 항목: {', '.join(missing_fields)})"
            logger.error(error_msg)
            return JSONResponse(
                status_code=400,
                content={
                    "status_code": 400,
                    "message": error_msg,
                },
            )

        logger.info("OCR 정보 추출 성공")
        return result

    except Exception as e:
        logger.error(f"OCR 실패 - {str(e)}")
        return JSONResponse(
            status_code=500,
            content={
                "status_code": 500,
                "message": "Server Error",
            },
        )
