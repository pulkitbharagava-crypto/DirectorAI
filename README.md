# DirectorAI 🎬
### From written stories to visual direction.

**What if a screenplay could become more than just text?**

DirectorAI is an AI-powered screenplay analysis and 2D previsualization tool built to explore a better way of translating written stories into structured visual plans.

A screenplay describes characters, dialogue, environments, actions and events. But turning those descriptions into individual shots, camera decisions and visual sequences requires another layer of interpretation.

DirectorAI aims to bridge that gap.

Instead of treating a screenplay as plain text, it analyses the story and breaks it down into elements that can be used for visual pre-production.

---

## 🎯 The Problem

A written story is only the beginning of filmmaking.

Before production, creators need to understand:
- What happens in each scene?
- Which characters are present?
- What objects and environmental elements matter?
- How should each action be visually presented?
- Which shot type, camera angle or movement communicates the moment effectively?

Planning these details manually can be time-consuming.

**DirectorAI explores how AI can assist creators in moving from screenplay understanding to structured shot planning and visual previsualization.**

---

## ✨ Core Features

| Feature | Description |
|---|---|
| AI Screenplay Analysis | Analyses written stories using Google Gemini. |
| Character Identification | Extracts characters and their descriptions. |
| Scene Breakdown | Organizes stories into individual scenes. |
| Dialogue Extraction | Identifies character dialogue. |
| Object & Action Recognition | Extracts relevant objects and actions. |
| Shot Planning | Breaks scenes into individual shots. |
| Camera Direction | Identifies shot types, angles and camera movements. |
| 2D Previsualization | Demonstrates planned scenes through a browser-based visual interface. |
| Interactive Properties | Allows inspection and editing of available scene and shot properties. |

---

## ⚙️ How It Works

```text
       WRITTEN SCREENPLAY
               |
               ▼
       FASTAPI BACKEND
               |
               ▼
       GOOGLE GEMINI API
               |
               ▼
       STORY UNDERSTANDING
               |
       ┌───────┼────────┐
       ▼       ▼        ▼
   Characters Scenes  Dialogue
       ▼       ▼        ▼
   Objects   Actions   Shots
               |
               ▼
       STRUCTURED ANALYSIS
               |
               ▼
       2D PREVISUALIZATION
               |
               ▼
        VISUAL SHOT PLAN
```

1. Enter a screenplay or written story.
2. The backend sends it to Google Gemini for analysis.
3. Gemini interprets the story and returns structured information.
4. DirectorAI organizes the information into characters, scenes, actions, objects, dialogue and shots.
5. The frontend presents the analysis and demonstrates the planned scenes through a 2D interface.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | API development and backend services |
| Google Gemini API | AI-powered screenplay understanding |
| JavaScript | Frontend logic and interactions |
| HTML5 | Application structure |
| CSS3 | Interface design |
| Canvas API | 2D scene rendering |
| Supabase | User authentication |

---

## 📁 Project Structure

```text
DirectorAI/
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── css/
│   │   ├── auth.css
│   │   └── style.css
│   └── js/
│       ├── auth.js
│       ├── supabase-config.js
│       └── app.js
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Google Gemini API key
- Supabase project
- Modern web browser
- Local development server

### 1. Clone the repository

```bash
git clone https://github.com/pulkitbhargava-crypto/DirectorAI.git
cd DirectorAI
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

Activate it on Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install -r backend/requirements.txt
```

### 4. Configure environment variables

Create a `.env` file inside the `backend` directory using `.env.example` as a reference.

Add your Gemini API key and any other required backend configuration.

**Never upload API keys, passwords or private credentials to GitHub.**

### 5. Configure Supabase

Create a Supabase project and configure the frontend with your own project URL and publishable key.

Configure the authentication redirect URLs for your local development environment.

Never expose the Supabase service-role key in frontend code.

### 6. Run the backend

```powershell
cd backend
python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 7. Run the frontend

Open the `frontend` folder using a local development server such as VS Code Live Server.

Launch:

```text
login.html
```

Ensure the frontend API configuration points to your running backend.

---

---

## 🤝 Feedback & Collaboration

Suggestions, feedback and discussions around AI-assisted filmmaking, screenwriting and pre-production workflows are welcome.

If you find the idea interesting, feel free to explore the repository and share your thoughts.

---

**Created by Pulkit Bhargava**
