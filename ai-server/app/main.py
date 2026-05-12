from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.core.config import get_settings
from fastapi.responses import JSONResponse

# 로그
from app.utils.logger import logger
# OCR 
from app.services.ocr_services import run_ocr

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_allow_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_prefix)


@app.post("/")
def root() -> dict[str, str]:
    return {"service": settings.app_name, "env": settings.app_env}


# ----------------OCR API-----------------

@app.get("/api/v1/ocr")
async def extract_id_info(idCardImage: UploadFile = File(...)):
    try:
        # 1. 업로드된 파일을 읽어서 이미지 변환
        contents = await idCardImage.read()
        
        result = run_ocr(contents)

        if result is None:
            logger.error("인식 결과가 없거나 실패함")
            return JSONResponse(
                status_code=400,
                content={
                        "status_code": 400,
                        "message" : "인식 결과가 없거나 실패함"
                    }
            )
        missing_fields = [k for k, v in result.items() if not v]

        if missing_fields:
            error_msg = f"OCR 인식 실패 (누락된 항목: {', '.join(missing_fields)})"
            logger.error(error_msg)
            return JSONResponse(
                status_code=400,
                content={
                        "status_code": 400,
                        "message" : error_msg
                }
            )
        logger.info("OCR 정보 추출 성공")
        return result

    except Exception as e:
        logger.error(f"OCR 실패 - {str(e)}")
        return JSONResponse(
            status_code=500,
            content={
                "status_code" : 500,
                "message" : "Server Error"
                }
        )