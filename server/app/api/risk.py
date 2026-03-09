from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from typing import Dict
from app.db import AsyncSessionLocal
from app.models import Risk
from app.services.risk_service import calculate_and_store_risk
from app.schemas import RiskRead
from typing import List
from fastapi import Depends
from app.api.auth import get_current_user

router = APIRouter(prefix="/risk",
                   tags=["Risk"],
                   dependencies=[Depends(get_current_user)])  # 🔐 JWT protection


def classify(score: float) -> str:
    if score < 25:
        return "LOW"
    elif score < 50:
        return "MODERATE"
    elif score < 75:
        return "HIGH"
    else:
        return "CRITICAL"
    
@router.get("/{venue_id}")
async def get_risk(venue_id: int) -> Dict:
    async with AsyncSessionLocal() as session:

        # 🔹 Get latest stored risk
        result = await session.execute(
            select(Risk)
            .where(Risk.venue_id == venue_id)
            .order_by(Risk.timestamp.desc())
            .limit(1)
        )

        risk_entry = result.scalar_one_or_none()

        if not risk_entry:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No risk data found for this venue"
            )

        return {
            "venue_id": venue_id,
            "risk_score": risk_entry.risk_score,
            "risk_level": classify(risk_entry.risk_score),
            "density_score": risk_entry.density_score,
            "growth_rate": risk_entry.growth_rate,
            "capacity_ratio": risk_entry.capacity_ratio,
            "timestamp": risk_entry.timestamp
        }

@router.get("/{venue_id}/history", response_model=List[RiskRead])
async def get_risk_history(venue_id: int, limit: int = 20):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(Risk)
            .where(Risk.venue_id == venue_id)
            .order_by(Risk.timestamp.desc())
            .limit(limit)
        )

        risks = result.scalars().all()

        if not risks:
            raise HTTPException(status_code=404, detail="No risk data found")

        return [
            {
                "venue_id": r.venue_id,
                "risk_score": r.risk_score,
                "risk_level": classify(r.risk_score),
                "density_score": r.density_score,
                "growth_rate": r.growth_rate,
                "capacity_ratio": r.capacity_ratio,
                "timestamp": r.timestamp
            }
            for r in risks
        ]
        