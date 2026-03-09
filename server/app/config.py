from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import AnyUrl
from functools import lru_cache


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"  # <-- IMPORTANT (prevents crash on extra env vars)
    )

    # Environment
    ENV: str = "development"

    # Security
    SECRET_KEY: str

    # Database
    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@127.0.0.1:5432/laminar"
    REDIS_URL: str = "redis://127.0.0.1:6379/0"
    CELERY_BROKER_URL: str = "redis://127.0.0.1:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://127.0.0.1:6379/0"

    # Workers
    WORKER_CONCURRENCY: int = 2
    UVICORN_WORKERS: int = 1

    # App
    APP_VERSION: str = "0.1.0"

    # AI (Optional)
    OLLAMA_URL: str | None = None
    OLLAMA_MODEL: str | None = None


@lru_cache()
def get_settings() -> Settings:
    return Settings()
