# DirectorAI — Story Analysis & 2D Previsualization

DirectorAI turns a story or screenplay into a structured scene-by-scene and shot-by-shot directing breakdown, then renders a lightweight 2D preview of the selected shot.

## What this version includes

- Gemini-powered story analysis and formatted screenplay output.
- Scene, character, dialogue, action, object and shot breakdown.
- Shot-level controls for shot type, camera angle and camera movement.
- Scene-level location, time and atmosphere controls.
- A Canvas-based 2D previsualization renderer with generic environments, characters, props, stairs, doors, furniture, trees and vehicles.
- Play, reset and browser-based WebM recording of the current shot.
- Existing Supabase authentication files retained.

## Requirements

- Python 3.10 or newer (3.11/3.12 recommended).
- A Gemini API key.
- Current Chrome or Edge for the WebM preview recording feature.

## Backend setup (Windows PowerShell)

Open a terminal in the `DirectorAI/backend` folder:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

Put your own Gemini key after `GEMINI_API_KEY=` in `.env`, save, and close Notepad. Do not share this file or upload it to GitHub.

Start the backend:

```powershell
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Check `http://127.0.0.1:8000/health` in your browser. It should report `gemini_configured: true`.

## Frontend setup

Keep the backend terminal running. Open a second terminal in the project folder and run:

```powershell
cd Frontend
py -m http.server 5500
```

Open `http://127.0.0.1:5500`.

If your Supabase authentication setup is enabled, use the existing login page and your configured Supabase project. The current `supabase-config.js` is retained from the supplied project.

## How to use

1. Enter a story or screenplay in the left panel.
2. Click **Analyze Story & Build Shots**.
3. Wait for Gemini to return the scene and shot breakdown.
4. Choose a scene and shot above the preview.
5. Inspect and edit the selected shot's properties on the right.
6. Press Play to animate the 2D preview.
7. Use **Download preview** to record the current shot as a WebM file (up to 15 seconds per export).

## Important limitations

- This is a 2D previsualization prototype, not a photorealistic video generator or editable 3D scene editor.
- The renderer uses reusable procedural drawings. It does not create a unique illustration for every possible object/action. Unknown objects use a generic prop fallback; complex actions are represented approximately.
- Editing shot type and camera movement updates the written shot metadata and visual camera indicator; it is not a physically accurate virtual camera system.
- Download exports the current 2D canvas preview to WebM, not MP4, and browser support varies.
- Wan2.2 video generation is intentionally not included in this prototype.
- Gemini output can vary. Review the generated breakdown and edit the shot properties when needed.

## Security

Never commit `.env`, API keys, service-role keys or passwords. The Gemini key belongs only in `backend/.env` on your machine.
