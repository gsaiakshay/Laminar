from fastapi.middleware.cors import CORSMiddleware
from .schemas import Health
from fastapi import FastAPI
from .config import get_settings
from .logging_ import configure_logging
from .api import router as api_router
from .middleware import ErrorHandlerMiddleware
from .db import engine
from .models import Base  # <-- IMPORTANT

settings = get_settings()

app = FastAPI(title="Laminar API", version=settings.APP_VERSION)
app.add_middleware(ErrorHandlerMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")

@app.on_event("startup")
async def startup_event():
    configure_logging()

    # ✅ Create all tables automatically
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        print("✅ Database tables created successfully.")    
    except Exception as e:
        print(f"Error occurred while creating tables: {e}")


@app.on_event("shutdown")
async def shutdown_event():
    await engine.dispose()


@app.get("/", include_in_schema=False)
async def root():
    return {"message": "Laminar API", "version": settings.APP_VERSION}


@app.get("/health", response_model=Health)
async def health():
    return Health(status="ok", version=settings.APP_VERSION)

for route in app.routes:
    print(route.path)