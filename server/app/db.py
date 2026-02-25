from sqlalchemy.ext.asyncio import AsyncEngine, create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import declarative_base
from .config import get_settings

settings = get_settings()

DATABASE_URL = str(settings.DATABASE_URL)

engine: AsyncEngine = create_async_engine(DATABASE_URL, future=True, echo=(settings.ENV=="development"))
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

Base = declarative_base()

async def get_session() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        yield session
