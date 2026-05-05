"""
/api/checkin/* and /api/progress/* — Daily check-in and stats.
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, text
from datetime import date, timedelta
import json

from models.database import get_db, CheckIn, SessionLog, VideoWatch, WordLog

router = APIRouter(tags=["Progress"])


# ══════════════════════════════════════════════════════════════
# CHECK-IN
# ══════════════════════════════════════════════════════════════
class CheckInUpdate(BaseModel):
    date: str               # "2025-05-04"
    scene_done: bool = False
    mirror_done: bool = False
    dissect_done: bool = False
    roleplay_done: bool = False
    watch_done: bool = False
    notes: str = ""


@router.get("/api/checkin/{date_str}")
async def get_checkin(date_str: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(CheckIn).where(CheckIn.date == date_str))
    checkin = result.scalar_one_or_none()
    if not checkin:
        return {
            "date": date_str, "scene_done": False, "mirror_done": False,
            "dissect_done": False, "roleplay_done": False, "watch_done": False,
            "notes": "", "all_done": False
        }
    return {
        "date": checkin.date,
        "scene_done": checkin.scene_done,
        "mirror_done": checkin.mirror_done,
        "dissect_done": checkin.dissect_done,
        "roleplay_done": checkin.roleplay_done,
        "watch_done": checkin.watch_done,
        "notes": checkin.notes,
        "all_done": all([checkin.scene_done, checkin.mirror_done,
                         checkin.dissect_done, checkin.roleplay_done, checkin.watch_done])
    }


@router.post("/api/checkin")
async def upsert_checkin(payload: CheckInUpdate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(CheckIn).where(CheckIn.date == payload.date))
    checkin = result.scalar_one_or_none()

    if checkin:
        checkin.scene_done   = payload.scene_done
        checkin.mirror_done  = payload.mirror_done
        checkin.dissect_done = payload.dissect_done
        checkin.roleplay_done= payload.roleplay_done
        checkin.watch_done   = payload.watch_done
        checkin.notes        = payload.notes
    else:
        checkin = CheckIn(**payload.model_dump())
        db.add(checkin)

    await db.commit()
    all_done = all([payload.scene_done, payload.mirror_done,
                    payload.dissect_done, payload.roleplay_done, payload.watch_done])
    return {"success": True, "all_done": all_done}


@router.post("/api/checkin/task")
async def mark_task(
    date_str: str,
    task: str,       # scene | mirror | dissect | roleplay | watch
    done: bool = True,
    db: AsyncSession = Depends(get_db)
):
    valid = {"scene_done", "mirror_done", "dissect_done", "roleplay_done", "watch_done"}
    field = f"{task}_done"
    if field not in valid:
        raise HTTPException(400, f"Unknown task: {task}")

    result = await db.execute(select(CheckIn).where(CheckIn.date == date_str))
    checkin = result.scalar_one_or_none()
    if not checkin:
        checkin = CheckIn(date=date_str)
        db.add(checkin)
    setattr(checkin, field, done)
    await db.commit()
    return {"success": True}


# ══════════════════════════════════════════════════════════════
# VIDEO WATCH RECORD
# ══════════════════════════════════════════════════════════════
class VideoWatchCreate(BaseModel):
    video_id: str
    title: str
    category: str
    watch_date: str
    duration_s: int = 0
    completed: bool = False


@router.post("/api/watch")
async def record_watch(payload: VideoWatchCreate, db: AsyncSession = Depends(get_db)):
    watch = VideoWatch(**payload.model_dump())
    db.add(watch)

    # Auto-mark watch task done if completed
    if payload.completed:
        result = await db.execute(select(CheckIn).where(CheckIn.date == payload.watch_date))
        checkin = result.scalar_one_or_none()
        if not checkin:
            checkin = CheckIn(date=payload.watch_date)
            db.add(checkin)
        checkin.watch_done = True

    await db.commit()
    return {"success": True}


# ══════════════════════════════════════════════════════════════
# WORD LOG
# ══════════════════════════════════════════════════════════════
class WordCreate(BaseModel):
    word: str
    translation: str
    scene: str = ""


@router.post("/api/words")
async def add_word(payload: WordCreate, db: AsyncSession = Depends(get_db)):
    db.add(WordLog(**payload.model_dump()))
    await db.commit()
    return {"success": True}


@router.get("/api/words")
async def get_words(limit: int = 50, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(WordLog).order_by(WordLog.logged_at.desc()).limit(limit)
    )
    words = result.scalars().all()
    return [{"word": w.word, "translation": w.translation, "scene": w.scene,
             "logged_at": w.logged_at.isoformat()} for w in words]


# ══════════════════════════════════════════════════════════════
# PROGRESS / STATS
# ══════════════════════════════════════════════════════════════
@router.get("/api/progress/stats")
async def get_stats(db: AsyncSession = Depends(get_db)):
    # Total check-in days
    checkin_count = await db.execute(select(func.count()).select_from(CheckIn))
    total_days = checkin_count.scalar()

    # Streak — count consecutive days ending today
    today = date.today()
    streak = 0
    d = today
    while True:
        res = await db.execute(select(CheckIn).where(CheckIn.date == str(d)))
        row = res.scalar_one_or_none()
        if row and any([row.scene_done, row.mirror_done, row.dissect_done,
                        row.roleplay_done, row.watch_done]):
            streak += 1
            d -= timedelta(days=1)
        else:
            break

    # Total words
    word_count = await db.execute(select(func.count()).select_from(WordLog))
    total_words = word_count.scalar()

    # Total AI sessions
    sess_count = await db.execute(select(func.count()).select_from(SessionLog))
    total_sessions = sess_count.scalar()

    # Videos watched
    vid_count = await db.execute(
        select(func.count()).select_from(VideoWatch).where(VideoWatch.completed == True)
    )
    total_videos = vid_count.scalar()

    # Last 30 days for calendar
    calendar = []
    for i in range(29, -1, -1):
        d = today - timedelta(days=i)
        res = await db.execute(select(CheckIn).where(CheckIn.date == str(d)))
        row = res.scalar_one_or_none()
        done = bool(row and any([row.scene_done, row.mirror_done, row.dissect_done,
                                  row.roleplay_done, row.watch_done]))
        calendar.append({"date": str(d), "done": done})

    return {
        "streak": streak,
        "total_days": total_days,
        "total_words": total_words,
        "total_sessions": total_sessions,
        "total_videos": total_videos,
        "calendar": calendar,
    }


@router.get("/api/progress/sessions")
async def get_sessions(limit: int = 20, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SessionLog).order_by(SessionLog.created_at.desc()).limit(limit)
    )
    sessions = result.scalars().all()
    return [{"tool": s.tool, "input": s.user_input[:200],
             "at": s.created_at.isoformat()} for s in sessions]
