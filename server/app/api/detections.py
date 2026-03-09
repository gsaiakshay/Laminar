import json
import asyncio
from fastapi import APIRouter, status, Depends
from celery.result import AsyncResult
from app.celery_app import celery_app
from app.tasks import run_detection
from ..api.auth import get_current_user
from ..models import User
from .stream import latest_detection
from fastapi.responses import StreamingResponse
from .stream import crowd_history

router = APIRouter(prefix="/detect",
                   tags=["Detection"],
                   )  # 🔐 JWT protection

@router.get("/latest")
def get_latest_detection():
    return latest_detection

@router.get("/live")
async def stream_live_detection():
    async def event_generator():
        while True:
            yield f"data: {json.dumps(latest_detection)}\n\n"
            await asyncio.sleep(1)

    return StreamingResponse(event_generator(),media_type="text/event-stream")
# =========================
# START DETECTION (Protected)
# =========================
@router.post("/{camera_id}", status_code=status.HTTP_202_ACCEPTED,dependencies=[Depends(get_current_user)])  # 🔐 JWT protection
async def start_detection(
    camera_id: int,
    current_user: User = Depends(get_current_user)  # 🔐 JWT protection
):
    task = run_detection.delay(camera_id)

    return {
        "task_id": task.id,
        "status": "processing"
    }


# =========================
# CHECK STATUS (Protected)
# =========================
@router.get("/status/{task_id}",
            dependencies=[Depends(get_current_user)]
            )
async def get_status(
    task_id: str,
    current_user: User = Depends(get_current_user)  # 🔐 JWT protection
):
    task_result = AsyncResult(task_id, app=celery_app)

    if task_result.state == "PENDING":
        return {"status": "pending"}

    if task_result.state == "SUCCESS":
        result=task_result.result
        
        return {
            "status": "completed",
            "result": result
        }

    if task_result.state == "FAILURE":
        return {
            "status": "failed",
            "error": str(task_result.info)
        }

    return {"status": task_result.state}

@router.get("/analytics")
def get_analytics():
    return {
        "history": crowd_history[-50:]
    }

@router.get("/analytics/live")
async def stream_analytics():
    async def event_generator():
        while True:
            yield f"data: {json.dumps(crowd_history[-50:])}\n\n"
            await asyncio.sleep(2)

    return StreamingResponse(event_generator(), media_type="text/event-stream")
