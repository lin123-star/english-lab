"""
Gemini service — all AI calls go through here.
Swap model or provider by changing this file only.
"""
import os
import httpx
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# ── 代理设置 ──────────────────────────────────────────────────
PROXY_URL = os.getenv("PROXY_URL", "http://127.0.0.1:7897")

# 让 google-generativeai SDK 走代理
# SDK 底层使用 httpx，通过环境变量注入即可
os.environ["HTTPS_PROXY"] = PROXY_URL
os.environ["HTTP_PROXY"]  = PROXY_URL

genai.configure(api_key=os.getenv("GEMINI_API_KEY", ""))

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-2.5-flash-lite")

_model = genai.GenerativeModel(MODEL_NAME)


async def ask(system: str, user: str, max_tokens: int = 1200) -> str:
    """Single-turn call with system + user prompt."""
    full_prompt = f"{system}\n\n---\n\n{user}"
    response = await _model.generate_content_async(
        full_prompt,
        generation_config=genai.types.GenerationConfig(
            max_output_tokens=max_tokens,
            temperature=0.7,
        ),
    )
    return response.text


async def chat(system: str, history: list[dict], user: str, max_tokens: int = 800) -> str:
    """
    Multi-turn chat call.
    history = [{"role": "user"|"model", "parts": "..."}]
    """
    chat_session = _model.start_chat(history=history)
    response = await chat_session.send_message_async(
        f"{system}\n\n{user}" if not history else user,
        generation_config=genai.types.GenerationConfig(
            max_output_tokens=max_tokens,
            temperature=0.8,
        ),
    )
    return response.text
