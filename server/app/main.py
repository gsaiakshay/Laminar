from fastapi import FastAPI
from .config import get_settings
from .logging_ import configure_logging
from .api import router as api_router
from .middleware import ErrorHandlerMiddleware
from .db import engine, AsyncSessionLocal
import asyncio

settings = get_settings()

app = FastAPI(title="Laminar API", version=settings.APP_VERSION)
app.add_middleware(ErrorHandlerMiddleware)

app.include_router(api_router, prefix="/api")

@app.on_event("startup")
async def startup_event():
    configure_logging()
    # Ensure DB engine is started (optional)
    async with engine.begin() as conn:
        pass

@app.on_event("shutdown")
async def shutdown_event():
    await engine.dispose()

@app.get("/", include_in_schema=False)
async def root():
    return {"message": "Laminar API", "version": settings.APP_VERSION}

@app.get("/health", response_model=Health)
async def health():
    from .schemas import Health
    return Health(status="ok", version=settings.APP_VERSION)
