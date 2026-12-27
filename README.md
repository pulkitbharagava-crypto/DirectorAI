# DirectorAI

I’m building DirectorAI to turn a screenplay into something you can actually plan and direct. Paste a story, get a scene-by-scene breakdown, and start figuring out how you want to shoot it.

## What it does

- Breaks a story into scenes, dialogue and actions using Google Gemini.
- Extracts characters and lets you add, edit or remove them.
- Suggests shots, camera angles and movements.
- Gives you a workspace to edit the breakdown yourself.
- Supports email accounts and guest sign-in.

## Built with

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, FastAPI, SlowAPI
- **AI:** Google Gemini API
- **Auth & security:** Supabase Auth and JWT verification, Cloudflare Turnstile, regex-based PII redaction
- **Hosting:** Vercel and Render

## Running locally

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

DirectorAI is a work in progress. AI-generated breakdowns are a starting point, not a finished shooting script.
