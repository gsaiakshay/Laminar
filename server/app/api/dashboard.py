from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from app.db import AsyncSessionLocal
from app.models import Risk, CrowdData, Alert


router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/{venue_id}")
async def get_dashboard(venue_id: int):
    async with AsyncSessionLocal() as session:

        # 🔹 Latest Risk
        risk_result = await session.execute(
            select(Risk)
            .where(Risk.venue_id == venue_id)
            .order_by(Risk.timestamp.desc())
            .limit(1)
        )
        latest_risk = risk_result.scalar_one_or_none()

        if not latest_risk:
            latest_risk=type('Risk', (), {'risk_score': 0, 'risk_level': 'LOW', 'timestamp': None})()  # Default risk if none found

        # 🔹 Risk History (last 5)
        history_result = await session.execute(
            select(Risk)
            .where(Risk.venue_id == venue_id)
            .order_by(Risk.timestamp.desc())
            .limit(5)
        )
        risk_history = history_result.scalars().all()

        # 🔥 Trend Logic
        trend = "STABLE"
        if len(risk_history) >= 2:
            latest_score = risk_history[0].risk_score
            previous_score = risk_history[1].risk_score

            if latest_score > previous_score:
                trend = "UP"
            elif latest_score < previous_score:
                trend = "DOWN"

        # 🔹 Latest Crowd
        crowd_result = await session.execute(
            select(CrowdData)
            .where(CrowdData.venue_id == venue_id)
            .order_by(CrowdData.timestamp.desc())
            .limit(1)
        )
        latest_crowd = crowd_result.scalar_one_or_none()
        latest_crowd_count = latest_crowd.count if latest_crowd else 0
        total_result=await session.execute(
            select(CrowdData)
        )
        crowd_rows=total_result.scalars().all()
        people_monitored = sum(c.count for c in crowd_rows) if crowd_rows else 0
        # 🔹 Latest Alerts
        alert_result = await session.execute(
            select(Alert)
            .where(Alert.venue_id == venue_id)
            .order_by(Alert.created_at.desc())
            .limit(5)
        )
        alerts = alert_result.scalars().all()

        return {
            "venue_id": venue_id,
            "people_monitored":people_monitored,
            "latest_crowd_count":latest_crowd_count,
            "current_risk": {
                "score": latest_risk.risk_score,
                "level": latest_risk.risk_level,
                "trend": trend,
                "timestamp": latest_risk.timestamp,
            },
            "risk_history": [
                {
                    "score": r.risk_score,
                    "level": r.risk_level,
                    "timestamp": r.timestamp,
                }
                for r in risk_history
            ],

            "recent_alerts": [
                {
                    "message": a.message,
                    "created_at": a.created_at,
                }
                for a in alerts
            ],
        }
    