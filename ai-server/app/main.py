from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import get_settings
from app.core.db import create_pool, ensure_schema

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    cfg = get_settings()
    pool = await create_pool(cfg)
    if pool is not None:
        await ensure_schema(pool)
    app.state.db_pool = pool
    try:
        yield
    finally:
        if pool is not None:
            await pool.close()


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_allow_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_prefix)


@app.get("/")
def root() -> dict[str, str]:
    return {"service": settings.app_name, "env": settings.app_env}
