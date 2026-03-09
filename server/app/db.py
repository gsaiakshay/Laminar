from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    create_async_engine,
    async_sessionmaker,
    AsyncSession,
)
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from typing import AsyncGenerator

from .config import get_settings

settings = get_settings()

DATABASE_URL = str(settings.DATABASE_URL)

# ----------------------------
# ASYNC ENGINE (FastAPI)
# ----------------------------
engine: AsyncEngine = create_async_engine(   # ✅ keep name as "engine"
    DATABASE_URL,
    future=True,
    echo=(settings.ENV == "development"),
    pool_size=10,
    max_overflow=20,
    pool_pre_ping=True
)

AsyncSessionLocal = async_sessionmaker(
    engine,
    expire_on_commit=False,
    class_=AsyncSession,
)

# ----------------------------
# SYNC ENGINE (Celery)
# ----------------------------
# Convert async URL to sync URL
SYNC_DATABASE_URL = DATABASE_URL.replace(
    "postgresql+asyncpg", "postgresql+psycopg2"
)

sync_engine = create_engine(
    SYNC_DATABASE_URL,
    future=True,
    echo=False,
)

SessionLocal = sessionmaker(
    bind=sync_engine,
    autocommit=False,
    autoflush=False,
)

# ----------------------------
Base = declarative_base()

# ----------------------------
# FastAPI dependency
# ----------------------------
async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session
        