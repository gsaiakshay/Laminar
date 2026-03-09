from fastapi import APIRouter

from .health import router as health_router
from .venues import router as venues_router
from .detections import router as detections_router
from .alerts import router as alerts_router
from .crowd import router as crowd_router
from .forecast import router as forecast_router
from .cameras import router as cameras_router
from .dashboard import router as dashboard_router
from .auth import router as auth_router
from .stream import router as stream_router
from .risk import router as risk_router

router = APIRouter()

router.include_router(health_router)
router.include_router(venues_router)
router.include_router(detections_router)
router.include_router(alerts_router)
router.include_router(crowd_router)
router.include_router(forecast_router)
router.include_router(cameras_router)
router.include_router(dashboard_router)
router.include_router(auth_router)
router.include_router(stream_router)
router.include_router(risk_router)
