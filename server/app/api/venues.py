from fastapi import APIRouter, Depends
from sqlalchemy import select
from ..db import AsyncSessionLocal
from ..models import Venue
from ..schemas import VenueRead

router = APIRouter()


@router.get("/venues", response_model=list[VenueRead])
async def list_venues():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(Venue))
        rows = result.scalars().all()
        return rows
