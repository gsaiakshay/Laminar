from fastapi import APIRouter
from app.services.growth_service import calculate_growth_rate

router = APIRouter(tags=["forecast"])


@router.get("/growth/{venue_id}")
async def get_growth(venue_id: int):
    rate = await calculate_growth_rate(venue_id)
    return {
        "venue_id": venue_id,
        "growth_rate_per_minute": rate
    }
