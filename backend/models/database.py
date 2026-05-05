from sqlalchemy import Column, Integer, String, DateTime, Text, Boolean, Float
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from datetime import datetime, timezone
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./english_lab.db")

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class CheckIn(Base):
    """Daily check-in record — one row per day."""
    __tablename__ = "checkins"

    id          = Column(Integer, primary_key=True, index=True)
    date        = Column(String(10), unique=True, index=True)   # "2025-05-04"
    scene_done  = Column(Boolean, default=False)
    mirror_done = Column(Boolean, default=False)
    dissect_done= Column(Boolean, default=False)
    roleplay_done=Column(Boolean, default=False)
    watch_done  = Column(Boolean, default=False)
    notes       = Column(Text, default="")
    created_at  = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class WordLog(Base):
    """Words the user has activated."""
    __tablename__ = "word_logs"

    id          = Column(Integer, primary_key=True, index=True)
    word        = Column(String(100))
    translation = Column(String(200))
    scene       = Column(String(100))
    logged_at   = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class SessionLog(Base):
    """Every AI interaction — for growth tracking."""
    __tablename__ = "session_logs"

    id          = Column(Integer, primary_key=True, index=True)
    tool        = Column(String(50))   # scene | mirror | dissect | roleplay | evolution | watch
    user_input  = Column(Text)
    ai_response = Column(Text)
    created_at  = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class VideoWatch(Base):
    """Video watch records for check-in credit."""
    __tablename__ = "video_watches"

    id          = Column(Integer, primary_key=True, index=True)
    video_id    = Column(String(50))
    title       = Column(String(200))
    category    = Column(String(50))   # bloomberg | ted | bbc | other
    watch_date  = Column(String(10))
    duration_s  = Column(Integer, default=0)   # seconds watched
    completed   = Column(Boolean, default=False)
    created_at  = Column(DateTime, default=lambda: datetime.now(timezone.utc))


async def init_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session
