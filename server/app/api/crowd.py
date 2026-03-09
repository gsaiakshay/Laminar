from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db import AsyncSessionLocal
from app.models import CrowdData
from .auth import get_current_user
from app.db import get_db

router = APIRouter(prefix="/crowd", tags=["crowd"])


@router.get("")
async def list_crowd_data(
    limit: int = 50,
    session: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user)
):
    result = await session.execute(
        select(CrowdData)
        .order_by(CrowdData.id.desc())
        .limit(limit)
    )

    records = result.scalars().all()
 
    return records
