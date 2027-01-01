# DirectorAI 🎬

**Turn a story into a video.**

DirectorAI is an AI-powered story-to-video creation platform in development. The goal is to take a story or script and help transform it into a visual video: understand the story, break it into scenes, plan shots, define characters and locations, and build toward generating animated/video scenes.

Rather than stopping at script writing, DirectorAI is being built around the complete story-to-video workflow — from the first idea to a visual result.

## The story-to-video workflow

1. **Story input** — start with a story, concept or screenplay.
2. **AI story understanding** — use Google Gemini to identify scenes, characters, dialogue, actions and important story details.
3. **Scene and shot planning** — organize the story into scenes and suggest camera angles, movements and visual direction.
4. **Production workspace** — review and edit the generated breakdown and character information.
5. **Video creation** — the longer-term goal is to turn planned scenes into generated video, with control over visual interpretation, continuity and the final sequence.

## Current progress

DirectorAI is an active work in progress. The current prototype focuses on the first stages of the pipeline: AI screenplay/story analysis, scene breakdown, character extraction and shot planning.

**End-to-end AI video generation is the intended direction and is still under development.** The current README describes the product vision; it does not mean that a complete text-to-video pipeline is already implemented.

## Planned direction

- Convert stories into structured, scene-by-scene video plans.
- Create consistent characters and locations across scenes.
- Generate visual storyboards and animated/video scenes.
- Connect external AI video-generation models for scene creation.
- Add voice, dialogue, music, subtitles and sound.
- Assemble scenes into a timeline with targeted revisions and export options.
- Improve visual continuity and give creators more control over how each scene is interpreted.

## Tech stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, FastAPI, SlowAPI
- **AI story analysis:** Google Gemini API
- **Authentication & security:** Supabase Auth and JWT verification, Cloudflare Turnstile, regex-based PII redaction
- **Hosting:** Vercel and Render

## Run locally

The app lives in `DirectorAI/`. Install Python 3.10+, then:

```bash
cd DirectorAI/backend
pip install -r requirements.txt
```

Add `GEMINI_API_KEY`, `SUPABASE_URL` and `SUPABASE_ANON_KEY` to `backend/.env`, then run:

```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Configure the Supabase URL and publishable key in `Frontend/js/supabase-config.js`, serve the frontend with a local web server, and open `index.html`. Configure Turnstile for your local hostname if you want to test protected sign-up or guest access.

## Security

Stories are checked for common personal identifiers before being sent to Gemini. This is basic pattern-based redaction, not a guarantee that all sensitive data will be caught. The analysis endpoint verifies Supabase tokens and limits requests to 4 per minute per client IP. The default rate-limit store is per process, not shared across multiple instances.

---

DirectorAI is being built to help creators go from **story to screen** — with AI-assisted planning and video generation at its core.
