from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from ..db import AsyncSessionLocal
from ..models import Venue
from ..schemas import VenueCreate, VenueRead
from typing import List
from fastapi import Depends
from ..api.auth import get_current_user
from app.models import CrowdData
router = APIRouter(prefix="/venues", 
                   tags=["Venues"],
                   dependencies=[Depends(get_current_user)])  # 🔐 JWT aprotection


# ✅ List Venues (with pagination)
@router.get("/", response_model=List[VenueRead])
async def list_venues(skip: int = 0, limit: int = 20):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Venue).offset(skip).limit(limit)
        )
        venues = result.scalars().all()
        return venues
    
# ✅ Create Venue
@router.post("/", response_model=VenueRead, status_code=status.HTTP_201_CREATED)
async def create_venue(venue: VenueCreate):
    async with AsyncSessionLocal() as session:
        db_venue = Venue(**venue.model_dump())
        session.add(db_venue)

        try:
            await session.commit()
            await session.refresh(db_venue)
        except IntegrityError:
            await session.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid venue data"
            )

        return db_venue


# ✅ Update Venue
@router.put("/{venue_id}", response_model=VenueRead)
async def update_venue(venue_id: int, updated_data: VenueCreate):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Venue).where(Venue.id == venue_id)
        )
        venue = result.scalar_one_or_none()

        if not venue:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Venue not found"
            )

        for key, value in updated_data.model_dump().items():
            setattr(venue, key, value)

        try:
            await session.commit()
            await session.refresh(venue)
        except IntegrityError:
            await session.rollback()
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid update data"
            )

        return venue


# ✅ Delete Venue (Production Safe)
@router.delete("/{venue_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_venue(venue_id: int):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Venue).where(Venue.id == venue_id)
        )
        venue = result.scalar_one_or_none()

        if not venue:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Venue not found"
            )

        try:
            await session.delete(venue)
            await session.commit()
        except IntegrityError:
            await session.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Cannot delete venue with related records"
            )

        return
    