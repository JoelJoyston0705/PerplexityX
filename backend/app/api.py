# app/api.py
import os
import re
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
from typing import Optional, List, Dict
# --- add near imports ---
from fastapi import Request, Depends, HTTPException
import secrets

PREMIUM_USERS = {"joel": "supersecret"}  # demo only
sessions = {}  # token -> user_id

def make_token() -> str:
    return secrets.token_urlsafe(32)

def require_auth(request: Request) -> str:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    token = auth.split(" ", 1)[1].strip()
    user_id = sessions.get(token)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired session token")
    return user_id

class LoginRequest(BaseModel):
    username: str
    password: str

@router.post("/login")
async def login(req: LoginRequest):
    if PREMIUM_USERS.get(req.username) != req.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = make_token()
    sessions[token] = req.username
    return {"token": token, "user_id": req.username}

# Protect your existing endpoints:
@router.post("/query")
async def process_query(request: Request, body: QueryRequest):
    authed_user = require_auth(request)
    # ...use authed_user instead of body.user_id...


load_dotenv()
router = APIRouter()

PERPLEXITY_API_KEY = os.getenv("PERPLEXITY_API_KEY")
PERPLEXITY_MODEL = os.getenv("PERPLEXITY_MODEL", "sonar-reasoning-pro")
PERPLEXITY_CHAT_URL = "https://api.perplexity.ai/chat/completions"

# In-memory conversation store: user_id -> list[{"role": "user"|"assistant"|"system", "content": str}]
conversations: Dict[str, List[Dict[str, str]]] = {}

# Rolling window config (keeps prompts small + fast)
MAX_TURNS = 8            # keep last N message pairs (user+assistant). Adjust if needed.
MAX_INPUT_CHARS = 15000  # safety cap for outbound request size

class QueryRequest(BaseModel):
    user_id: str
    query: str
    memory_enabled: Optional[bool] = False

class ResetRequest(BaseModel):
    user_id: str

def strip_think(text: str) -> str:
    if not isinstance(text, str):
        return text
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL | re.IGNORECASE)
    # strip trailing numeric citations like [1][2]
    text = re.sub(r"(?:\s*\[\d+\])+\s*$", "", text).strip()
    return text

def build_messages(user_id: str, user_query: str, use_memory: bool) -> List[Dict[str, str]]:
    """
    Build the messages array to send to Perplexity:
    - If memory ON: include the last N turns + the new user message
    - If memory OFF: include only the new user message
    """
    msgs: List[Dict[str, str]] = []

    # Optional system prompt (kept short)
    msgs.append({
        "role": "system",
        "content": "You are a helpful, concise assistant. Answer directly and clearly."
    })

    if use_memory:
        history = conversations.get(user_id, [])
        # Keep only last MAX_TURNS*2 messages (user+assistant per turn). System is separate.
        truncated = history[-(MAX_TURNS*2):] if len(history) > (MAX_TURNS*2) else history
        msgs.extend(truncated)

    # Append the new user message
    msgs.append({"role": "user", "content": user_query})

    # Safety cap: if too long, trim oldest non-system messages
    def total_chars(m: List[Dict[str, str]]) -> int:
        return sum(len(x.get("content", "")) for x in m)

    while total_chars(msgs) > MAX_INPUT_CHARS and len(msgs) > 2:
        # remove the second item if it isn't system (index 1), else remove index 2
        if msgs[1]["role"] != "system":
            msgs.pop(1)
        else:
            msgs.pop(2)

    return msgs

@router.post("/query")
async def process_query(request: QueryRequest):
    if not request.query or not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    if not PERPLEXITY_API_KEY:
        raise HTTPException(status_code=500, detail="Server misconfiguration: missing PERPLEXITY_API_KEY")

    # Build chat messages
    messages = build_messages(request.user_id, request.query.strip(), request.memory_enabled)

    headers = {
        "Authorization": f"Bearer {PERPLEXITY_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": PERPLEXITY_MODEL,
        "messages": messages,
        "max_tokens": 512,
        "temperature": 0.2,
    }

    timeout = httpx.Timeout(30.0, connect=10.0)
    async with httpx.AsyncClient(timeout=timeout) as client:
        resp = await client.post(PERPLEXITY_CHAT_URL, json=payload, headers=headers)
        try:
            resp.raise_for_status()
        except httpx.HTTPStatusError:
            try:
                err = resp.json()
            except Exception:
                err = {"status_text": resp.text}
            raise HTTPException(status_code=resp.status_code, detail=f"Perplexity API error: {err}")

        data = resp.json()

    # Extract assistant content (OpenAI-compatible)
    try:
        content = data["choices"][0]["message"]["content"]
    except Exception:
        content = str(data)

    clean = strip_think(content)

    # Update memory if enabled: append user + assistant messages
    if request.memory_enabled:
        conv = conversations.get(request.user_id, [])
        conv.append({"role": "user", "content": request.query.strip()})
        conv.append({"role": "assistant", "content": clean})
        # Keep only last MAX_TURNS*2 messages
        conversations[request.user_id] = conv[-(MAX_TURNS*2):]

    return {"response": clean}

@router.post("/reset")
async def reset_memory(req: ResetRequest):
    conversations.pop(req.user_id, None)
    return {"status": "ok", "message": f"Memory cleared for user_id={req.user_id}"}
