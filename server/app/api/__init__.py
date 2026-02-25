from fastapi import APIRouter
from .health import router as health_router
from .venues import router as venues_router
from .alerts import router as alerts_router

router = APIRouter()
router.include_router(health_router)
router.include_router(venues_router)
router.include_router(alerts_router)
