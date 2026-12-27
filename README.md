# DirectorAI

**AI-assisted story development and screenplay breakdown.**

DirectorAI turns a written story or screenplay into a structured creative blueprint, helping a writer organise characters, scenes, dialogue, actions and shot ideas.

## Current features

- Email sign-in, registration and anonymous guest sessions with Supabase.
- Gemini-powered story analysis.
- Character extraction, plus the ability to add, edit and remove characters.
- Scene-by-scene story breakdown, including dialogue and actions.
- Editable scene details and shot suggestions, including shot type, camera angle and movement.
- Browser-based workspace for reviewing the generated breakdown.

## Technology

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, FastAPI
- **AI:** Google Gemini API
- **Authentication:** Supabase
- **Deployment:** Vercel (frontend) and Render (backend)

## Project structure

The application code is in the `DirectorAI/` folder:

```text
DirectorAI/
├── Frontend/
│   ├── index.html
│   ├── login.html
│   ├── workspace.html
│   ├── css/
│   └── js/
└── backend/
    ├── main.py
    └── requirements.txt
```

## Run locally

1. Install Python 3.10 or newer.
2. In `DirectorAI/backend`, create and activate a virtual environment.
3. Install dependencies with `pip install -r requirements.txt`.
4. Create `.env` in `DirectorAI/backend` and add `GEMINI_API_KEY`, `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
5. Start the API from that folder:

   ```bash
   uvicorn main:app --reload --host 127.0.0.1 --port 8000
   ```

6. Serve the `DirectorAI/Frontend` folder with a local web server and open its `index.html` entry point.
7. Configure the Supabase project URL and publishable key in `Frontend/js/supabase-config.js`.

## Scope and limitations

DirectorAI is a story-development and screenplay-planning prototype. It does **not** currently generate finished video, 3D scenes or rendered animation. AI-generated story breakdowns may need human review and editing.

## Security notes

- Keep the Gemini API key in the backend environment, never in frontend code or Git.
- The browser uses a Supabase publishable key; configure Supabase access policies appropriately.
- The analysis API verifies Supabase bearer tokens server-side and accepts anonymous Supabase guest sessions. Enable anonymous sign-ins in Supabase Authentication; configure CAPTCHA for public guest access.
- The backend redacts email addresses, Indian phone numbers, Aadhaar-shaped numbers and PAN-shaped identifiers before sending stories to Gemini. This is limited pattern-based redaction, not comprehensive DLP; avoid entering real sensitive information.
- SlowAPI limits analysis to 4 requests per minute per client IP. The default in-memory store is per process; configure trusted proxy IP handling and shared Redis-backed limits for multi-instance production deployments.

## Deployment

- Frontend: Vercel
- Backend: Render
- The frontend API URL is configured in `Frontend/js/app.js`.
