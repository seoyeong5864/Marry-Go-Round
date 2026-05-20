from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Marry Go Round AI Server"
    app_env: str = "local"
    api_prefix: str = "/api/v1"
    cors_allow_origins: str = "*"

    ollama_base_url: str = "http://ollama:11434"
    ollama_model: str = "gemma4:e2b"
    # 매칭 의미 유사도(임베딩) 모델. Ollama embedding 모델을 사용한다.
    ollama_embed_model: str = "qllama/multilingual-e5-small"
    ollama_timeout_sec: int = 120
    image_download_timeout_sec: int = 10
    image_max_edge_px: int = 896

    ai_postgres_host: str = ""
    ai_postgres_port: int = 5432
    ai_postgres_user: str = ""
    ai_postgres_password: str = ""
    ai_postgres_database: str = ""

    rabbitmq_host: str = ""
    rabbitmq_port: int = 5672
    rabbitmq_user: str = ""
    rabbitmq_password: str = ""
    rabbitmq_vhost: str = "/"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
