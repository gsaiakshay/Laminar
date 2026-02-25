import asyncio
from ..celery_worker import celery_app
from .services.detection import detector
from .db import AsyncSessionLocal
from .models import CrowdData, Camera


@celery_app.task(bind=True)
def process_frame(self, camera_id: int, image_bytes: bytes):
    """Process a single frame from camera, run detection, and store crowd data."""
    async def _run():
        res = detector.infer_image_bytes(image_bytes)
        count = int(res.get("person_count", 0))
        async with AsyncSessionLocal() as session:
            # store crowd data
            cd = CrowdData(venue_id=1, timestamp=None, count=count)
            session.add(cd)
            await session.commit()

    asyncio.run(_run())
