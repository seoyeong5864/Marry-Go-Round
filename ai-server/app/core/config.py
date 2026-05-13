from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Marry Go Round AI Server"
    app_env: str = "local"
    api_prefix: str = "/api/v1"
    cors_allow_origins: str = "*"

    ollama_base_url: str = "http://ollama:11434"
    ollama_model: str = "hf.co/unsloth/gemma-4-E2B-it-GGUF:UD-Q4_K_XL"
    ollama_timeout_sec: int = 60
    image_download_timeout_sec: int = 10
    image_max_edge_px: int = 896

    ai_postgres_host: str = ""
    ai_postgres_port: int = 5432
    ai_postgres_user: str = ""
    ai_postgres_password: str = ""
    ai_postgres_database: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
