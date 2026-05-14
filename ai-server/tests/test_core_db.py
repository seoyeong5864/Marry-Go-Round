# Postgres DSN 빌더 단위 테스트
from __future__ import annotations

from pydantic_settings import SettingsConfigDict

from app.core.config import Settings
from app.core.db import build_postgres_dsn


def _settings(**kwargs: object) -> Settings:
    class _S(Settings):
        model_config = SettingsConfigDict(env_file=None, extra="ignore")

    return _S(**kwargs)


def test_build_postgres_dsn_returns_none_when_host_empty():
    s = _settings(ai_postgres_host="  ")
    assert build_postgres_dsn(s) is None


def test_build_postgres_dsn_encodes_special_chars():
    s = _settings(
        ai_postgres_host="postgres",
        ai_postgres_port=5432,
        ai_postgres_user="user@domain",
        ai_postgres_password="p@ss:word",
        ai_postgres_database="my/db",
    )
    dsn = build_postgres_dsn(s)
    assert dsn is not None
    assert "postgres:5432" in dsn
    assert "user%40domain" in dsn
    assert "p%40ss%3Aword" in dsn
    assert "my%2Fdb" in dsn
