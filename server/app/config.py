from pydantic import BaseSettings, AnyUrl
from functools import lru_cache

class Settings(BaseSettings):
    ENV: str = "development"
    SECRET_KEY: str
    DATABASE_URL: AnyUrl
    REDIS_URL: AnyUrl
    CELERY_BROKER_URL: AnyUrl
    CELERY_RESULT_BACKEND: AnyUrl
    WORKER_CONCURRENCY: int = 2
    UVICORN_WORKERS: int = 1
    APP_VERSION: str = "0.1.0"

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
