# easyLyf

**Your personal AI operating system.** easyLyf brings tasks, reminders, calendar, finance, notes, habits and goals together in one app, with an AI assistant that manages all of them through chat or voice.

It runs as a web app (FastAPI + Next.js), and since v25 it also ships as a Windows desktop app built with Electron.

---

## Features

| Module | What it does |
|---|---|
| **AI Chat** | Talk to the assistant in plain language: "add a task", "remind me at 6 pm", "log 200 for food". Chat sessions are saved, and the assistant remembers context over time. |
| **Voice** | Speak instead of typing. Speech-to-text and spoken replies use Sarvam AI. |
| **Day Planner** | The AI builds a plan for your day from your tasks, events and reminders, and shows it as a card in the chat. |
| **Tasks** | Create, filter, categorise and complete tasks, with optimistic UI updates. |
| **Reminders** | One-time and repeating reminders, with in-app notifications and WhatsApp messages (Twilio). |
| **Calendar** | Month, week and day views, with categories and event priorities. |
| **Finance** | Track income and expenses, see monthly summaries and category breakdowns, and manage payment methods. |
| **Notes** | Notes organised by category. |
| **Habits** | Daily habit tracking with streaks and skip days. |
| **Goals** | Goals with milestones and due dates. |
| **Accounts** | Sign up and log in with JWT. Every user's data is kept separate. |

The UI works on both desktop and mobile screen sizes.

---

## Tech stack

- **Backend:** Python, FastAPI, SQLAlchemy (SQLite by default, Postgres/Neon supported), APScheduler
- **AI:** Google Gemini, Mem0 (long-term memory), Sarvam AI (voice)
- **Chat storage:** MongoDB
- **Notifications:** Twilio WhatsApp
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS
- **Desktop:** Electron, electron-builder (NSIS installer), PyInstaller (backend `.exe`)

---

## Project structure

```
.
├── backend/              FastAPI app
│   ├── main.py           app entry: routers, CORS, startup seeding
│   ├── run_server.py     server entrypoint (used by the desktop app)
│   ├── routes/           API endpoints (tasks, chat, calendar, finance, notes, habits, goals, planner, auth ...)
│   ├── models/           SQLAlchemy models
│   ├── schemas/          Pydantic schemas
│   ├── services/         AI, auth, memory, MongoDB, notifications
│   ├── scheduler.py      reminder scheduler
│   └── scripts/          one-off DB maintenance scripts
├── frontend/             Next.js app (src/app, src/components, src/lib, src/hooks)
├── desktop/              Electron shell (main.js, preload.js, static-server.js)
├── clean_database/       scripts to reset MongoDB / Neon data
└── build-desktop.ps1     builds the Windows installer in one step
```

---

## Getting started

### Requirements

- Python 3.11+
- Node.js 20+
- API keys for the services you want to use (see [Environment variables](#environment-variables))

### 1. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
pip install PyJWT "passlib[bcrypt]" pymongo dnspython requests

copy .env.example .env         # macOS/Linux: cp .env.example .env
# then fill in your keys in .env

python run_server.py           # or: uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8000`, and interactive docs are at `http://127.0.0.1:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3001`.

### 3. Desktop app (optional)

Run the desktop window against the dev server, with live reload:

```bash
cd frontend && npm run dev     # terminal 1
cd desktop && npm install && npm run dev   # terminal 2
```

Build the Windows installer from the project root:

```powershell
.\build-desktop.ps1
```

The script builds the frontend static export, then the backend `.exe` (PyInstaller), then the installer. The installer ends up at `desktop\release\easyLyf Setup 1.0.0.exe`.

See [desktop/README.md](desktop/README.md) for more details.

---

## Environment variables

Create `backend/.env` from `backend/.env.example`. **Never commit `.env`.** It is already listed in `.gitignore`.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini, the AI assistant |
| `DATABASE_URL` | Database URL. Leave empty to use local SQLite. |
| `SECRET_KEY` | Secret for signing JWT login tokens. Set a long random value. |
| `MONGO_API_KEY` | MongoDB connection, for chat history |
| `MEM0_API_KEY` | Mem0, the assistant's long-term memory |
| `SARVAM_API_KEY` | Sarvam AI, for voice input and output |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio account |
| `TWILIO_WHATSAPP_FROM`, `WHATSAPP_PHONE_NUMBER` | WhatsApp sender and recipient numbers for reminders |
| `EASYLYF_HOST`, `EASYLYF_PORT` | Optional. Backend host and port (default `127.0.0.1:8000`). |

---

## Version history

The project grew through 26 saved versions. Each version is one commit, tagged `v1` to `v26`:

- **v1–v3:** AI chat, tasks, reminders, calendar
- **v4–v5:** finance, notes, habits and goals modules
- **v6–v13:** mobile layouts, chat history and memory, per-module styling
- **v14–v18:** AI tools for every module, the Day Planner, and the agent-style chat
- **v19–v24:** voice, user accounts, repeating reminders, caching and optimistic UI
- **v25–v26:** Windows desktop app, phone numbers and per-user reminders

Browse the [commits](../../commits/main) to see what changed in each version, or open the [tags](../../tags) to view the full code of any version.

---

## License

Private project. © 2026 Vraj. All rights reserved.
