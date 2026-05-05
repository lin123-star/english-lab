"""
/api/ai/* — All AI-powered learning tool endpoints.
"""
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import json

from models.database import get_db, SessionLog
from services.gemini import ask, chat

router = APIRouter(prefix="/api/ai", tags=["AI Tools"])


# ── Shared logger ─────────────────────────────────────────────
async def log_session(db: AsyncSession, tool: str, user_input: str, response: str):
    db.add(SessionLog(tool=tool, user_input=user_input, ai_response=response))
    await db.commit()


# ══════════════════════════════════════════════════════════════
# 1. SCENE VOCAB ACTIVATOR
# ══════════════════════════════════════════════════════════════
class SceneRequest(BaseModel):
    scene: str   # e.g. "在浴室洗澡"


@router.post("/scene")
async def scene_vocab(req: SceneRequest, db: AsyncSession = Depends(get_db)):
    if not req.scene.strip():
        raise HTTPException(400, "Scene cannot be empty")

    system = """You are a friendly English teacher for a Chinese professional.
Give exactly 10 essential English words/phrases for their scene.

Respond ONLY as valid JSON, no markdown, no extra text:
{
  "scene_en": "English scene name",
  "words": [
    {"word": "shower head", "zh": "花洒", "example": "The shower head was clogged."},
    ...10 items total...
  ],
  "tip": "One practical tip for using these words naturally."
}"""

    raw = await ask(system, f"场景：{req.scene}", max_tokens=900)

    try:
        clean = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        data = json.loads(clean)
    except Exception:
        raise HTTPException(500, "AI response parse error — try again")

    await log_session(db, "scene", req.scene, raw)
    return data


# ══════════════════════════════════════════════════════════════
# 2. SPEAKING MIRROR
# ══════════════════════════════════════════════════════════════
class MirrorRequest(BaseModel):
    text: str   # Chinese input


@router.post("/mirror")
async def speaking_mirror(req: MirrorRequest, db: AsyncSession = Depends(get_db)):
    if not req.text.strip():
        raise HTTPException(400, "Text cannot be empty")

    system = """Translate the Chinese text into 3 English versions.
Respond ONLY as valid JSON, no markdown:
{
  "formal": "...",
  "casual": "...",
  "native": "...",
  "insight": "2 sentences explaining key differences and when to use each."
}"""

    raw = await ask(system, req.text, max_tokens=600)

    try:
        clean = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        data = json.loads(clean)
    except Exception:
        raise HTTPException(500, "AI response parse error — try again")

    await log_session(db, "mirror", req.text, raw)
    return data


# ══════════════════════════════════════════════════════════════
# 3. FINANCIAL NEWS DISSECTOR
# ══════════════════════════════════════════════════════════════
class DissectRequest(BaseModel):
    text: str   # News paragraph


@router.post("/dissect")
async def dissect_news(req: DissectRequest, db: AsyncSession = Depends(get_db)):
    if not req.text.strip():
        raise HTTPException(400, "News text cannot be empty")

    system = """You are an English teacher specializing in financial English for Chinese learners.
Analyze the news paragraph. Respond ONLY as valid JSON, no markdown:
{
  "key_terms": [
    {"term": "...", "zh": "...", "definition": "plain English definition"},
    ...5-7 items...
  ],
  "hard_sentence": {
    "original": "the complex sentence",
    "breakdown": "plain explanation of its structure and meaning"
  },
  "simplified": "Entire paragraph rewritten in simple English.",
  "real_meaning": "2-3 sentences: real-world implication for the reader."
}"""

    raw = await ask(system, req.text, max_tokens=1000)

    try:
        clean = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        data = json.loads(clean)
    except Exception:
        raise HTTPException(500, "AI response parse error — try again")

    await log_session(db, "dissect", req.text, raw)
    return data


# ══════════════════════════════════════════════════════════════
# 4. ROLEPLAY
# ══════════════════════════════════════════════════════════════
ROLE_OPENERS = {
    "client":      "Hi! Thanks for meeting me. I've been hearing great things about your product — could you give me a quick overview of what problem it solves?",
    "investor":    "I've looked at your deck. Interesting numbers. But before we go further — what's your unfair advantage? Why can't someone copy this in 6 months?",
    "interviewer": "Thanks for coming in. Tell me about yourself — and specifically, why do you want this role at this stage of your career?",
    "friend":      "Hey! So what do you do? I'm always curious when I meet people from the tech world — what's it like right now?",
}

ROLE_SYSTEMS = {
    "client":      "You are a foreign business client evaluating a Chinese startup's product. Be professional, curious, slightly skeptical. Ask tough but fair questions.",
    "investor":    "You are a venture investor. You're experienced, direct, and analytical. Ask probing questions about business model, defensibility, and traction.",
    "interviewer": "You are a professional interviewer at a company. Be warm but thorough. Dig into motivations, skills, and fit.",
    "friend":      "You are a friendly English-speaking expat getting to know someone new. Be casual, curious, and fun.",
}

class RoleplayRequest(BaseModel):
    role: str           # client | investor | interviewer | friend
    history: list[dict] # [{"role": "user"|"model", "content": "..."}]
    message: str


@router.post("/roleplay")
async def roleplay(req: RoleplayRequest, db: AsyncSession = Depends(get_db)):
    if req.role not in ROLE_SYSTEMS:
        raise HTTPException(400, f"Unknown role: {req.role}")
    if not req.message.strip():
        raise HTTPException(400, "Message cannot be empty")

    # Convert history to Gemini format
    gemini_history = []
    for h in req.history:
        gemini_history.append({
            "role": "user" if h["role"] == "user" else "model",
            "parts": [h["content"]]
        })

    system = f"""{ROLE_SYSTEMS[req.role]}

After your in-character reply, add a coach note separated EXACTLY by the string "---NOTE---":
- If there were English errors: "You said: [their phrase] → Better: [correction]. [1-line explanation]"
- If English was good: "✓ Natural English! [one specific compliment]"

Keep your in-character reply to 2-4 sentences. Be engaging."""

    raw = await chat(system, gemini_history, req.message, max_tokens=500)

    parts = raw.split("---NOTE---")
    reply = parts[0].strip()
    note = parts[1].strip() if len(parts) > 1 else "✓ Keep going!"

    await log_session(db, "roleplay", req.message, raw)
    return {"reply": reply, "note": note}


@router.get("/roleplay/opener/{role}")
async def roleplay_opener(role: str):
    if role not in ROLE_OPENERS:
        raise HTTPException(404, "Role not found")
    return {"opener": ROLE_OPENERS[role], "role": role}


# ══════════════════════════════════════════════════════════════
# 5. EVOLUTION / GROWTH HISTORY
# ══════════════════════════════════════════════════════════════
class EvolutionRequest(BaseModel):
    early: str
    recent: str


@router.post("/evolution")
async def evolution(req: EvolutionRequest, db: AsyncSession = Depends(get_db)):
    if not req.early.strip() or not req.recent.strip():
        raise HTTPException(400, "Both writing samples required")

    system = """You are an encouraging English teacher comparing two writing samples from the same student.
Respond ONLY as valid JSON, no markdown:
{
  "verdict": "1-2 honest warm sentences about overall growth",
  "improved": ["specific improvement 1", "specific improvement 2", "...up to 5"],
  "still_working": ["area 1 with kind advice", "...up to 3"],
  "next_level": ["specific action 1", "specific action 2", "specific action 3"]
}"""

    user = f"EARLY WRITING:\n{req.early}\n\nRECENT WRITING:\n{req.recent}"
    raw = await ask(system, user, max_tokens=800)

    try:
        clean = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        data = json.loads(clean)
    except Exception:
        raise HTTPException(500, "AI response parse error — try again")

    await log_session(db, "evolution", f"early:{req.early[:100]}", raw)
    return data


# ══════════════════════════════════════════════════════════════
# 6. WATCH QUIZ — AI question after watching a video
# ══════════════════════════════════════════════════════════════
class WatchQuizRequest(BaseModel):
    video_title: str
    category: str       # bloomberg | ted | bbc
    user_answer: str    # what they understood


@router.post("/watch-quiz")
async def watch_quiz(req: WatchQuizRequest, db: AsyncSession = Depends(get_db)):
    system = """You are a friendly English teacher reviewing a student's comprehension after watching a video.
The student answered in English about what they understood.

Respond ONLY as valid JSON:
{
  "feedback": "Warm 1-2 sentence feedback on their understanding",
  "correction": "Any English grammar/expression corrections (or null if none)",
  "follow_up": "One interesting follow-up question to deepen engagement",
  "passed": true
}
Always set passed to true if they made a genuine attempt."""

    user = f"Video: {req.video_title} ({req.category})\nStudent answer: {req.user_answer}"
    raw = await ask(system, user, max_tokens=400)

    try:
        clean = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
        data = json.loads(clean)
    except Exception:
        raise HTTPException(500, "AI response parse error")

    await log_session(db, "watch", req.user_answer, raw)
    return data
