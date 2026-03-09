from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from ..db import AsyncSessionLocal
from ..models import Camera, Venue
from ..schemas import CameraCreate, CameraRead
from typing import List
from fastapi import Depends
from ..api.auth import get_current_user

router = APIRouter(prefix="/cameras",
                   tags=["Cameras"],
                   dependencies=[Depends(get_current_user)])  # 🔐 JWT protection


# ✅ List Cameras
@router.get("/", response_model=List[CameraRead])
async def list_cameras(skip: int = 0, limit: int = 20):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Camera).offset(skip).limit(limit)
        )
        cameras = result.scalars().all()
        return cameras


# ✅ Get Single Camera
@router.get("/{camera_id}", response_model=CameraRead)
async def get_camera(camera_id: int):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Camera).where(Camera.id == camera_id)
        )
        camera = result.scalar_one_or_none()

        if not camera:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Camera not found"
            )

        return camera


# ✅ Create Camera
@router.post("/", response_model=CameraRead, status_code=status.HTTP_201_CREATED)
async def create_camera(camera: CameraCreate):
    async with AsyncSessionLocal() as session:

        # Ensure venue exists
        venue_result = await session.execute(
            select(Venue).where(Venue.id == camera.venue_id)
        )
        venue = venue_result.scalar_one_or_none()

        if not venue:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Associated venue not found"
            )

        db_camera = Camera(**camera.model_dump())
        session.add(db_camera)
        await session.commit()
        await session.refresh(db_camera)

        return db_camera


# ✅ Update Camera
@router.put("/{camera_id}", response_model=CameraRead)
async def update_camera(camera_id: int, updated_data: CameraCreate):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Camera).where(Camera.id == camera_id)
        )
        camera = result.scalar_one_or_none()

        if not camera:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Camera not found"
            )

        for key, value in updated_data.model_dump().items():
            setattr(camera, key, value)

        await session.commit()
        await session.refresh(camera)

        return camera


# ✅ Delete Camera
@router.delete("/{camera_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_camera(camera_id: int):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Camera).where(Camera.id == camera_id)
        )
        camera = result.scalar_one_or_none()

        if not camera:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Camera not found"
            )

        await session.delete(camera)
        await session.commit()
        