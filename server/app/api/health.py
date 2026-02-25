from fastapi import APIRouter
from ..config import get_settings
from ..schemas import Health
from ..db import engine
import asyncio

router = APIRouter()
settings = get_settings()


@router.get("/health", response_model=Health)
async def health():
    # Basic DB connectivity check
    try:
        async with engine.connect() as conn:
            await conn.execute("SELECT 1")
    except Exception:
        return {"status": "db-unavailable", "version": settings.APP_VERSION}

    return {"status": "ok", "version": settings.APP_VERSION}
