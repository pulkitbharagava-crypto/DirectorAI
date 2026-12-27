import json
import logging
import os
import re
import httpx
import time
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request, Depends
from fastapi.security import HTTPBearer
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from google import genai

load_dotenv()
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("directorai")

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key) if api_key else None
app = FastAPI(title="DirectorAI Story Analysis API", version="1.0.0")


limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
bearer = HTTPBearer(auto_error=False)
def verify_token(credentials=Depends(bearer)):
    url = os.getenv("SUPABASE_URL", "").rstrip("/")
    key = os.getenv("SUPABASE_ANON_KEY", "")
    if not url or not key:
        raise HTTPException(503, "Supabase authentication not configured.")
    if not credentials:
        raise HTTPException(401, "Sign in or continue as guest.")
    try:
        response = httpx.get(url + "/auth/v1/user", headers={"apikey": key, "Authorization": "Bearer " + credentials.credentials}, timeout=10)
    except httpx.RequestError:
        raise HTTPException(503, "Authentication service unavailable.")
    if response.status_code in (401, 403):
        raise HTTPException(401, "Invalid or expired session.")
    if response.status_code != 200:
        raise HTTPException(503, "Authentication service unavailable.")
    user = response.json()
    if not user.get("id"):
        raise HTTPException(401, "Invalid session.")
    return user

def redact_pii(text: str) -> str:
    patterns = [
        ("EMAIL", r"\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b"),
        ("AADHAAR", r"(?<!\d)[2-9]\d{3}[ -]?\d{4}[ -]?\d{4}(?!\d)"),
        ("PAN", r"\b[A-Z]{5}\d{4}[A-Z]\b"),
        ("PHONE", r"(?<!\w)(?:\+91[ -]?)?[6-9]\d{4}[ -]?\d{5}(?!\w)"),
    ]
    for label, pattern in patterns:
        text = re.sub(pattern, f"[REDACTED_{label}]", text, flags=re.IGNORECASE if label == "EMAIL" else 0)
    return text

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5501",
        "http://localhost:5501",
        "https://directorai-gold.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Script(BaseModel):
    screenplay: str = Field(min_length=1, max_length=30000)
    show_subtitles: bool = True

@app.get("/")
def home():
    return {"message": "DirectorAI backend is running", "configured": client is not None}

@app.get("/health")
def health():
    return {"status": "ok", "gemini_configured": client is not None}

@app.post("/analyze")
@limiter.limit("4/minute")
def analyze_script(request: Request, data: Script, user: dict = Depends(verify_token)):
    if client is None:
        raise HTTPException(status_code=503, detail="Gemini API key is missing. Add GEMINI_API_KEY to backend/.env and restart the backend.")
    screenplay = data.screenplay.strip()
    if not screenplay:
        raise HTTPException(status_code=400, detail="Please enter a story or screenplay.")

    screenplay = redact_pii(screenplay)
    prompt = f'''You are DirectorAI, a professional story analyst, film director and 2D previsualization planner.
Analyze the user's story and create a faithful, detailed, chronological scene-by-scene and shot-by-shot breakdown.

CORE RULES:
- Preserve all story events, character names, chronology and supplied dialogue. Never silently omit important actions.
- Input may be prose, a rough story or a screenplay. Infer scene boundaries when needed.
- Do not restrict locations or props to a small preset list. Identify every visually relevant environment, prop, structure and action that the story actually requires: stairs, doors, corridors, vehicles, furniture, phones, tools, roads, trees, weather, etc. Do not add irrelevant objects.
- For every shot, specify a concise visual description, environment, visible objects, characters, actions, camera angle, shot type, camera movement, lighting and estimated duration.
- Make actions concrete and visually demonstrable. Use normalized action ids where possible: walk, run, enter, exit, climb_stairs, descend_stairs, sit, stand, turn, look, point, pick_up, put_down, open_door, close_door, fall, get_up, talk, gesture, drive, stop, jump, fight, wait, custom. For custom actions include a clear description.
- Each shot must include a list of objects with name, kind and position_hint (left/center/right/foreground/background). Include only story-relevant objects.
- Each scene must have an environment_type chosen from indoor, house, garden, street, forest, beach, office, kitchen, corridor, stairs, vehicle, outdoor, other. Use other if needed and describe it.
- Output valid JSON only. Do not use markdown fences.

Return exactly this structure:
{{
 "title": "Short story title",
 "logline": "One sentence summary",
 "formatted_screenplay": "Formatted screenplay, preserving events and dialogue",
 "characters": [{{"name":"Name","role":"Role","description":"Description","appearance":"Visual appearance"}}],
 "scenes": [{{
   "scene_number": 1,
   "heading": "INT./EXT. LOCATION - TIME",
   "location": "Specific location",
   "environment_type": "indoor",
   "time": "Night",
   "atmosphere": "Mood",
   "lighting": "Lighting description",
   "characters": ["Name"],
   "objects": [{{"name":"Door","kind":"door","position_hint":"right"}}],
   "actions": [{{"character":"Name","action":"enters","action_id":"enter","description":"Name enters through the doorway","object":"Door"}}],
   "emotions": [{{"character":"Name","emotion":"Fear"}}],
   "dialogue": [{{"speaker":"Name","text":"Dialogue","emotion":"Nervous"}}],
   "shots": [{{
     "shot_number": 1,
     "shot_type": "Wide Shot",
     "camera_angle": "Eye Level",
     "camera_movement": "Static",
     "description": "What the audience sees",
     "focus_character": "Name",
     "environment_type": "indoor",
     "environment_details": "A dim room with a visible doorway",
     "objects": [{{"name":"Door","kind":"door","position_hint":"right"}}],
     "actions": [{{"character":"Name","action_id":"enter","description":"Walks into the room","object":"Door"}}],
     "lighting": "Low warm practical light",
     "duration_seconds": 5
   }}]
 }}]
}}

Ensure scenes and shots are non-empty, chronological and specific. If a scene has multiple meaningful beats, create multiple shots. Do not invent dialogue. Keep JSON compact but sufficiently detailed.

STORY / SCREENPLAY:
{screenplay}'''

    for attempt in range(3):
        try:
            response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=prompt
)
            if not response.text:
                raise ValueError("Gemini returned an empty response.")
            result: Any = json.loads(response.text)
            if not isinstance(result, dict) or not isinstance(result.get("scenes"), list) or not result["scenes"]:
                raise ValueError("Gemini response did not contain a valid non-empty scenes list.")
            # Normalize fields so the frontend can safely render partial model output.
            result.setdefault("characters", [])
            for si, scene in enumerate(result["scenes"]):
                scene.setdefault("scene_number", si + 1)
                scene.setdefault("shots", [])
                scene.setdefault("objects", [])
                scene.setdefault("actions", [])
                for qi, shot in enumerate(scene["shots"]):
                    shot.setdefault("shot_number", qi + 1)
                    shot.setdefault("objects", scene.get("objects", []))
                    shot.setdefault("actions", scene.get("actions", []))
                    shot.setdefault("environment_type", scene.get("environment_type", "other"))
                    shot.setdefault("environment_details", scene.get("location", "Scene environment"))
                    shot.setdefault("duration_seconds", 5)
            return {"status": "success", "analysis": result, "preferences": {"show_subtitles": data.show_subtitles}}
        except json.JSONDecodeError:
            logger.exception("Gemini returned invalid JSON")
            raise HTTPException(status_code=502, detail="Gemini returned invalid JSON. Please try again.")
        except ValueError as exc:
            raise HTTPException(status_code=502, detail=str(exc))
        except Exception as exc:
            code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
            if str(code) in {"503", "429"} and attempt < 2:
                time.sleep(2 ** attempt)
                continue
            logger.exception("Screenplay analysis failed")
            if str(code) == "429":
                raise HTTPException(status_code=429, detail="Gemini quota or rate limit reached. Try again later.")
            if str(code) == "503":
                raise HTTPException(status_code=503, detail="Gemini is temporarily unavailable. Try again shortly.")
            raise HTTPException(status_code=500, detail="Analysis failed. Please try again.")
