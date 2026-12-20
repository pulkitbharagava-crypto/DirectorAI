# DirectorAI — Story Studio

DirectorAI is an AI-assisted story-development and screenplay-planning prototype. It turns a written story or screenplay into an editable creative breakdown.

## Features

- Supabase email registration and sign-in.
- Gemini-powered story analysis and screenplay formatting.
- Character extraction, with manual add, edit and remove controls.
- Scene breakdowns with locations, time, atmosphere, actions and dialogue.
- Shot suggestions with editable shot type, camera angle, camera movement and description.
- Responsive browser-based workspace.

## Technology

- Frontend: HTML, CSS and JavaScript
- Backend: Python and FastAPI
- AI: Google Gemini API
- Authentication: Supabase
- Hosting: Vercel and Render

## Run the backend locally

Use Python 3.10 or newer.

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Add your Gemini key to `.env`:

```text
GEMINI_API_KEY=your_key_here
```

Start the API:

```powershell
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Run the frontend locally

Serve the `Frontend` folder with a local web server. Configure `Frontend/js/supabase-config.js` with your Supabase project URL and publishable key. The frontend currently calls the deployed Render API by default; set `window.DIRECTORAI_API_URL` before loading `js/app.js` if you want to use a different API address.

## Current scope

This is a screenplay and story-planning tool, not a finished video generator. Animation and video export are not part of the current product.

AI results can be incomplete or inaccurate; review and edit the generated material.

## Security

Never commit `.env`, Gemini API keys, Supabase secret/service-role keys or passwords. The frontend sign-in flow protects the normal workspace route. The FastAPI `/analyze` endpoint currently does not validate Supabase access tokens, so it is not yet restricted to authenticated users. Add server-side token validation and appropriate request limits before treating the API as production-secure.
