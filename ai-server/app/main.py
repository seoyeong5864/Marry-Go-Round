from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from app.api.router import api_router
from app.core.config import get_settings
from fastapi.responses import JSONResponse

# ---------OCR 위한 라이브러리 추가--------
from app.services.ocr_services import run_ocr
# ----------------------------------------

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

        if result is None or not result.get("name"):
            print("[FAIL] : 인식 결과가 없거나 실패함")
            return JSONResponse(
                status_code=400,
                content={
                        "status_code": 400,
                        "message" : "Image is wrong or can't recognize"
                    }
            )
        print("[SUCCESS] : OCR 정보 추출 성공")
        return result

    except Exception as e:
        print(f"[ERROR] : OCR 실패 - {str(e)}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={
                "status_code" : 500,
                "message" : "Server Error"
                }
        )