from sqlalchemy import select
from app.db import AsyncSessionLocal
from app.models import CrowdData
from datetime import datetime


async def calculate_growth_rate(venue_id: int):
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            select(CrowdData)
            .where(CrowdData.venue_id == venue_id)
            .order_by(CrowdData.timestamp.desc())
            .limit(2)
        )
        records = result.scalars().all()

        if len(records) < 2:
            return 0.0

        latest = records[0]
        previous = records[1]

        time_diff = (latest.timestamp - previous.timestamp).total_seconds() / 60

        if time_diff == 0:
            return 0.0

        growth = (latest.count - previous.count) / time_diff
        return round(growth, 2)
    