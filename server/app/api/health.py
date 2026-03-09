from fastapi import APIRouter
from sqlalchemy import text

from ..config import get_settings
from ..schemas import Health
from ..db import AsyncSessionLocal

router = APIRouter()
settings = get_settings()


@router.get("/health", response_model=Health)
async def health():
    try:
        async with AsyncSessionLocal() as session:
            await session.execute(text("SELECT 1"))

        return {
            "status": "ok",
            "version": settings.APP_VERSION,
        }

    except Exception:
        return {
            "status": "db-unavailable",
            "version": settings.APP_VERSION,
        }
    