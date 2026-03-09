from fastapi import APIRouter
from sqlalchemy import select
from app.db import AsyncSessionLocal
from app.models import Alert, Venue
from sse_starlette.sse import EventSourceResponse
import asyncio

router = APIRouter(prefix="/alerts", tags=["alerts"])


# ----------------------------------
# GET ALERT LIST
# ----------------------------------

@router.get("/")
async def list_alerts(limit: int = 100):

    async with AsyncSessionLocal() as session:

        result = await session.execute(
            select(Alert)
            .order_by(Alert.id.desc())
            .limit(limit)
        )

        alerts = result.scalars().all()

        data = []

        for alert in alerts:

            # get venue name
            venue_result = await session.execute(
                select(Venue).where(Venue.id == alert.venue_id)
            )

            venue = venue_result.scalar_one_or_none()

            data.append({
                "id": alert.id,
                "venue_name": venue.name if venue else f"Venue {alert.venue_id}",
                "severity": "critical",  # for testing
                "message": alert.message,
                "created_at": alert.created_at
            })

        return data


# ----------------------------------
# STREAM ALERTS (REAL-TIME)
# ----------------------------------

@router.get("/stream")
async def stream_alerts():

    async def event_generator():

        last_id = 0

        while True:

            async with AsyncSessionLocal() as session:

                result = await session.execute(
                    select(Alert)
                    .where(Alert.id > last_id)
                    .order_by(Alert.id)
                )

                alerts = result.scalars().all()

                for alert in alerts:

                    last_id = alert.id

                    yield {
                        "event": "new_alert",
                        "data": alert.message
                    }

            await asyncio.sleep(2)

    return EventSourceResponse(event_generator())
