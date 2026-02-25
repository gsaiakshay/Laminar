from fastapi import APIRouter, Response
from sqlalchemy import select
from ..db import AsyncSessionLocal
from ..models import Alert as AlertModel
import asyncio
from starlette.responses import EventSourceResponse

router = APIRouter()


@router.get("/alerts")
async def list_alerts(limit: int = 100):
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(AlertModel).order_by(AlertModel.id.desc()).limit(limit))
        rows = result.scalars().all()
        return rows


@router.post("/alerts/{alert_id}/ack")
async def ack_alert(alert_id: int):
    async with AsyncSessionLocal() as session:
        row = await session.get(AlertModel, alert_id)
        if not row:
            return {"ok": False}
        # naive ack: add message prefix
        row.message = (row.message or "") + " [acknowledged]"
        await session.commit()
        return {"ok": True}


@router.delete("/alerts/{alert_id}")
async def delete_alert(alert_id: int):
    async with AsyncSessionLocal() as session:
        row = await session.get(AlertModel, alert_id)
        if not row:
            return {"ok": False}
        await session.delete(row)
        await session.commit()
        return {"ok": True}


async def event_generator():
    # Heartbeat SSE stream; replace with pub/sub in production
    while True:
        await asyncio.sleep(15)
        yield "event: heartbeat\ndata: {}\n\n"


@router.get('/alerts/stream')
async def alerts_stream():
    return EventSourceResponse(event_generator())
