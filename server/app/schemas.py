from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr
# -------------------------
# Health Schema
# -------------------------
class Health(BaseModel):
    status: str
    version: str


# -------------------------
# Venue Schemas
# -------------------------
class VenueBase(BaseModel):
    name: str
    capacity: Optional[int] = None


class VenueCreate(VenueBase):
    pass


class VenueRead(VenueBase):
    id: int

    class Config:
        from_attributes = True


# -------------------------
# Alert Schemas (future-ready)
# -------------------------
class AlertRead(BaseModel):
    id: int
    venue_id: int
    message: str
    created_at: datetime

    class Config:
        from_attributes = True


class CameraBase(BaseModel):
    name: str
    venue_id: int
    rtsp_url: Optional[str] = None
    active: Optional[bool] = True


class CameraCreate(CameraBase):
    pass


class CameraRead(CameraBase):
    id: int

    class Config:
        from_attributes = True  

# -------------------------
# Risk Schemas
# -------------------------

class RiskRead(BaseModel):
    venue_id: int
    risk_score: float
    density_score: float
    growth_rate: float
    capacity_ratio: float
    risk_level: str
    timestamp: datetime

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
