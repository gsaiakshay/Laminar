import logging
from app.db import AsyncSessionLocal
from app.models import Alert
from app.services.ai_service import generate_crowd_analysis

logger = logging.getLogger(__name__)

ALERT_THRESHOLD = 5


async def create_alert_if_needed(venue_id: int, person_count: int):
    """
    Async alert creation.
    Must be awaited from async context.
    """

    if person_count > 300:
        level="HIGH"
    elif person_count > 150:
        level="MEDIUM"
    else:
        return
    print(f"ALERT:{level} crowd detected at venue {venue_id}")

    async with AsyncSessionLocal() as session:
        alert = Alert(
            venue_id=venue_id,
            message=ai_message
        )
        session.add(alert)
        await session.commit()

    logger.info("AI Alert created successfully")
    