# DirectorAI — Screenplay Intelligence

DirectorAI turns a story or screenplay into a structured screenplay and scene-by-scene, shot-by-shot production breakdown. The current product focus is screenplay intelligence and editable directing/production properties; the legacy 2D animation preview is being retired.

## Current workflow

1. Sign in or create an account through the Supabase login page.
2. Enter a story or screenplay.
3. Run Gemini-powered analysis.
4. Review the formatted screenplay, character breakdown, scenes, actions, dialogue and suggested shots.
5. Select a scene and shot, then edit shot type, camera angle, camera movement, description, location, time, atmosphere and lighting.
6. Add character details where needed.

## Requirements

- Python 3.10 or newer (3.11/3.12 recommended).
- A Gemini API key.
- A Supabase project for authentication.

## Backend setup (Windows PowerShell)

Open a terminal in `DirectorAI/backend`:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

Add your key as `GEMINI_API_KEY=` in `.env`. Never commit this file or expose the key.

Start the API:

```powershell
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/health`.

## Frontend setup

From the `DirectorAI/Frontend` directory:

```powershell
py -m http.server 5500
```

Open `http://127.0.0.1:5500/login.html`. Configure the Supabase project in `js/supabase-config.js` for your own deployment.

## Authentication and deployment notes

- The app page checks for a valid Supabase session and redirects unauthenticated visitors to `login.html`.
- Signed-in users visiting the login page are redirected to `index.html`.
- The frontend is a static site. Configure your hosting provider's root route to serve `login.html` if you want the login form to be the first page at the domain root.
- The Supabase publishable/anon key may be used in browser code; never place a service-role key in frontend files.
- The current route guard is a frontend navigation control. Protect sensitive backend data and operations with server-side authentication and authorization as well; hiding a page is not a security boundary.

## Current limitations

- The application currently generates and edits a structured screenplay/production breakdown; it does not render a finished video.
- The 2D/Phaser animation and browser WebM preview workflow is no longer part of the primary UI.
- Review AI-generated scenes, dialogue and shot suggestions for accuracy before using them in production.

## Security

Never commit `.env`, API keys, service-role keys or passwords. Keep the Gemini API key on the backend only.
