"""
English Lab — FastAPI Backend
Run: uvicorn main:app --reload --port 8000
"""
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from models.database import init_db
from routers.ai import router as ai_router
from routers.progress import router as progress_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    print("✅ Database ready")
    yield


app = FastAPI(
    title="English Lab API",
    version="1.0.0",
    description="AI-powered English learning backend using Gemini 2.5 Flash Lite",
    lifespan=lifespan,
)

# CORS
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ai_router)
app.include_router(progress_router)

# 在 app.include_router 后面加：
static_path = os.path.join(os.path.dirname(__file__), "../frontend/dist")
app.mount("/assets", StaticFiles(directory=f"{static_path}/assets"), name="assets")

@app.get("/{full_path:path}")
async def serve_frontend(full_path: str):
    return FileResponse(f"{static_path}/index.html")

@app.get("/")
async def root():
    return {
        "name": "English Lab API",
        "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash-lite"),
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health")
async def health():
    return {"ok": True}

