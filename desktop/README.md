# easyLyf Desktop (Electron)

Windows desktop wrapper for easyLyf. App ka UI/UX aur features bilkul same hain —
ye layer sirf backend + frontend ko ek `.exe` me pack karti hai.

```
easyLyf.exe (Electron main process)
├── easylyf-backend.exe   spawn karta hai  → http://127.0.0.1:8000
├── static server         chalata hai      → http://127.0.0.1:3001  (frontend/out)
└── BrowserWindow         load karta hai   → http://127.0.0.1:3001
```

---

## Roz ka development (jaisa pehle tha)

Kuch nahi badla:

```bash
# terminal 1
cd backend && python run_server.py        # ya: uvicorn main:app --reload

# terminal 2
cd frontend && npm run dev                # http://localhost:3001
```

Browser me test karo — Electron ki zarurat nahi.

Desktop window me live-reload chahiye to:

```bash
cd frontend && npm run dev        # terminal 1
cd desktop && npm run dev         # terminal 2 — EASYLYF_DEV_URL se next dev load karega
```

---

## Desktop app chalana (bina installer banaye)

```bash
cd frontend && npm run build      # ek baar — frontend/out banata hai
cd desktop && npm install         # ek baar
cd desktop && npm start
```

Backend `.exe` na bana ho to Electron apne aap `python run_server.py` chala deta hai.

---

## Installer banana

```powershell
# project root se
.\build-desktop.ps1
```

Ye teen kaam karta hai:
1. `frontend` → `npm run build` (Next.js static export → `frontend/out`)
2. `backend` → `pyinstaller easylyf-backend.spec` → `backend/dist/easylyf-backend/`
3. `desktop` → `electron-builder` → `desktop/release/easyLyf Setup 1.0.0.exe`

Sirf ek hissa dobara build karna ho:

```powershell
.\build-desktop.ps1 -SkipBackend       # backend .exe pehle se bana hai
.\build-desktop.ps1 -SkipFrontend
.\build-desktop.ps1 -SkipInstaller     # sirf build, installer nahi
```

---

## Icon

Abhi ka icon: **purple rounded square + white lightning bolt** (⚡).
Gradient `#a779fa → #6d28d9`, app ke `--accent-purple: #8b5cf6` se match karta hua.

| File | Kahan dikhta hai |
|---|---|
| `desktop/build/icon.ico` | `.exe`, installer, Start menu, desktop shortcut, taskbar, tray |
| `desktop/build/icon.png` | 1024×1024 master |
| `frontend/src/app/favicon.ico` | app ke andar (tab icon) |

Icon programmatically generate hota hai — script: `desktop/build/make_icon.py`
(PIL se vector bolt draw karke teeno files likh deta hai).
Colors/shape badalne ho to `TOP`, `BOTTOM`, `BOLT_PTS` edit karke chalao:

```bash
python desktop/build/make_icon.py
.\build-desktop.ps1 -SkipBackend
```

Bilkul naya logo lagana ho to:

1. 1024×1024 PNG banao (transparent background)
2. Multi-size `.ico` me convert karo (16/32/48/256 zaroori), warna electron-builder reject karega
   - CLI: `npx png-to-ico logo.png > icon.ico`
   - Online: [icoconvert.com](https://icoconvert.com)
3. Replace karo: `desktop/build/icon.ico` **aur** `frontend/src/app/favicon.ico`
4. Rebuild: `.\build-desktop.ps1 -SkipBackend`

---

## Settings — `main.js` ke top par

| Constant | Default | Kya karta hai |
|---|---|---|
| `MINIMIZE_TO_TRAY` | `false` | `true` karo to window close karne par app tray me chalti rahegi — **reminders live rahenge** |
| `OPEN_AT_LOGIN` | `false` | `true` karo to PC start hote hi easyLyf launch hogi |
| `BACKEND_PORT` | `8000` | Mat badalna — frontend me 61 files me hardcoded hai |
| `FRONTEND_PORT` | `3001` | Busy ho to apne aap koi free port le lega |

---

## Data kahan store hota hai

| | Dev | Packaged app |
|---|---|---|
| DB (agar SQLite) | `backend/easylyf.db` | `%APPDATA%\easyLyf\easylyf.db` |
| Logs | `backend/logs/app.log` | `%APPDATA%\easyLyf\logs\app.log` |
| Login token | browser localStorage | `%APPDATA%\easyLyf\Local Storage\` |

Abhi `.env` me `DATABASE_URL` **Neon (cloud Postgres)** par set hai — matlab app ko
chalne ke liye internet chahiye. Offline chahiye to `.env` me:

```
DATABASE_URL=sqlite:///./easylyf.db
```

(Purana Neon data apne aap migrate nahi hoga.)

---

## Troubleshooting

**"Backend start nahi hua" dialog**
- `%APPDATA%\easyLyf\logs\app.log` dekho
- Aksar wajah: internet band (Neon/Mongo cloud), ya `.env` missing

**Port 8000 busy**
- Electron detect kar leta hai aur us chalte backend ko use karta hai
- Zombie process ho to: `taskkill /f /im easylyf-backend.exe`

**`Error: Electron failed to install correctly`**
- `node_modules/electron` delete karke `npm install` dobara

**`TypeError: Cannot read properties of undefined (reading 'isPackaged')`**
- Shell me `ELECTRON_RUN_AS_NODE=1` set hai (VS Code extension host aisa karta hai)
- Normal terminal se chalao, ya `Remove-Item Env:\ELECTRON_RUN_AS_NODE` pehle

**PyInstaller build ke baad `ModuleNotFoundError`**
- `easylyf-backend.spec` ke `hiddenimports` list me wo module add karo, rebuild karo
- Agar module `EXCLUDES` list me hai to wahan se hatao — jaise `googleapiclient`,
  jise `google.generativeai` hard import karta hai

**Backend bundle bahut bada (1 GB+)**
- `collect_all()` tumhare global Python ki bhaari libraries (tensorflow, cv2, pandas,
  scipy) kheench leta hai
- `easylyf-backend.spec` ki `EXCLUDES` list me unhe add karo. Abhi ka size: **~270 MB**

**`ERROR: Cannot create symbolic link : A required privilege is not held`**
- electron-builder ke `winCodeSign` package me macOS symlinks hain, jo Windows par bina
  admin / Developer Mode ke extract nahi hote
- `build-desktop.ps1` isko apne aap handle karta hai (7za wrapper jo exit code 0 deta hai)
- Manual `npm run dist` chalate waqt ye workaround nahi lagta — **build script use karo**

**`build-desktop.ps1` par ParserError**
- Windows PowerShell 5.1 BOM-less UTF-8 ko ANSI ki tarah padhta hai
- Script ko **ASCII-only** rakho (em-dash, box-drawing characters mat daalo)

**Windows SmartScreen "protected your PC"**
- Unsigned `.exe` hai → "More info" → "Run anyway"
- Permanently hatane ke liye code signing certificate chahiye

---

## ⚠️ Installer share mat karna

Packaged app ke `resources/backend/.env` me tumhari **Gemini, Neon, MongoDB, Twilio,
Sarvam** ki API keys plain text me hoti hain. Koi bhi installer khol ke nikaal sakta hai.
Ye build sirf apne PC ke liye hai.
