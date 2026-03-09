from sqlalchemy import select
from app.db import AsyncSessionLocal
from app.models import CrowdData, Venue, Risk, Alert
from datetime import datetime


def classify_risk(score: float) -> str:
    if score < 25:
        return "LOW"
    elif score < 50:
        return "MODERATE"
    elif score < 75:
        return "HIGH"
    else:
        return "CRITICAL"


async def calculate_and_store_risk(venue_id: int):

    async with AsyncSessionLocal() as session:

        result = await session.execute(
            select(CrowdData)
            .where(CrowdData.venue_id == venue_id)
            .order_by(CrowdData.timestamp.desc())
            .limit(2)
        )

        rows = result.scalars().all()

        if not rows:
            return None

        latest = rows[0]
        previous = rows[1] if len(rows) > 1 else None

        venue_result = await session.execute(
            select(Venue).where(Venue.id == venue_id)
        )

        venue = venue_result.scalar_one_or_none()

        if not venue:
            return None

        capacity_ratio = latest.count / venue.capacity if venue.capacity else 0
        density_score = round(capacity_ratio * 100, 2)

        growth_rate = 0
        if previous:
            growth_rate = max(0, latest.count - previous.count)

        risk_score = density_score * 0.6 + growth_rate * 2
        risk_score = min(100, round(risk_score, 2))

        risk_level = classify_risk(risk_score)

        # STORE RISK
        risk_entry = Risk(
            venue_id=venue_id,
            density_score=density_score,
            growth_rate=growth_rate,
            capacity_ratio=round(capacity_ratio, 2),
            risk_score=risk_score,
            risk_level=risk_level
        )

        session.add(risk_entry)

        # ---------------------------
        # TEST ALERT TRIGGER
        # ---------------------------

        if latest.count > 0:

            alert = Alert(
                venue_id=venue_id,
                message=f"⚠ Crowd detected: {latest.count} people",
                created_at=datetime.utcnow()
            )

            session.add(alert)

        await session.commit()

        return {
            "venue_id": venue_id,
            "risk_score": risk_score,
            "risk_level": risk_level,
            "density_score": density_score,
            "growth_rate": growth_rate,
            "capacity_ratio": capacity_ratio,
            "timestamp": datetime.utcnow()
        }
    