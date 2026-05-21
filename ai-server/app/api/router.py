from fastapi import APIRouter
from app.api.v1.health import router as health_router
from app.api.v1.ocr import router as ocr_router
from app.api.v1.tag import router as tag_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["health"])
api_router.include_router(ocr_router, tags=["ocr"])
api_router.include_router(tag_router, tags=["tag"])
