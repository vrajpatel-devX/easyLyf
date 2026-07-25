"use strict";

const { app, BrowserWindow, Menu, Tray, shell, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const http = require("http");
const { spawn, spawnSync } = require("child_process");

const startStaticServer = require("./static-server");

// ──────────────────────── Settings (yahan toggle karo) ────────────────────────
const BACKEND_PORT = 8000; // frontend me hardcoded hai — mat badalna
const FRONTEND_PORT = 3001;
const MINIMIZE_TO_TRAY = false; // true = window close karne par app tray me chalti rahegi (reminders live rahenge)
const OPEN_AT_LOGIN = false; // true = PC start hote hi easyLyf khud launch hogi

// ──────────────────────── Paths ────────────────────────
const isDev = !app.isPackaged;
const PROJECT_ROOT = path.join(__dirname, "..");
const RESOURCES = isDev ? PROJECT_ROOT : process.resourcesPath;

const FRONTEND_OUT = isDev
  ? path.join(PROJECT_ROOT, "frontend", "out")
  : path.join(RESOURCES, "out");

const BACKEND_DIR = isDev
  ? path.join(PROJECT_ROOT, "backend")
  : path.join(RESOURCES, "backend");

const BACKEND_EXE = isDev
  ? path.join(BACKEND_DIR, "dist", "easylyf-backend", "easylyf-backend.exe")
  : path.join(BACKEND_DIR, "easylyf-backend.exe");

const ICON = path.join(__dirname, "build", "icon.ico");

// ──────────────────────── State ────────────────────────
let mainWindow = null;
let tray = null;
let backendProcess = null;
let staticServer = null;
let isQuitting = false;

// ──────────────────────── App identity ────────────────────────
// Default me Electron package.json ke `name` (easylyf-desktop) se userData folder banata hai.
// Isko explicitly set karo taki DB/logs/localStorage hamesha %APPDATA%\easyLyf me rahein.
app.setName("easyLyf");
app.setPath("userData", path.join(app.getPath("appData"), "easyLyf"));

// ──────────────────────── Single instance ────────────────────────
if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}

app.on("second-instance", () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    if (!mainWindow.isVisible()) mainWindow.show();
    mainWindow.focus();
  }
});

// ──────────────────────── Backend ────────────────────────

function log(...args) {
  console.log("[easyLyf]", ...args);
}

process.on("uncaughtException", (err) => {
  console.error("[easyLyf] uncaught exception:", err && err.stack ? err.stack : err);
});

process.on("unhandledRejection", (err) => {
  console.error("[easyLyf] unhandled rejection:", err && err.stack ? err.stack : err);
});

/** Check karo ki port par pehle se kuch chal raha hai (manually chalu kiya hua backend). */
function isPortInUse(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: "127.0.0.1", port, path: "/", timeout: 1200 }, (res) => {
      res.resume();
      resolve(true);
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => {
      req.destroy();
      resolve(false);
    });
  });
}

/** Backend ready hone ka intezaar — fixed sleep se zyada reliable. */
function waitForBackend(port, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve) => {
    const tick = () => {
      const req = http.get({ host: "127.0.0.1", port, path: "/", timeout: 1500 }, (res) => {
        res.resume();
        resolve(true);
      });
      req.on("error", retry);
      req.on("timeout", () => {
        req.destroy();
        retry();
      });
    };
    const retry = () => {
      if (Date.now() > deadline) return resolve(false);
      setTimeout(tick, 400);
    };
    tick();
  });
}

async function startBackend() {
  if (await isPortInUse(BACKEND_PORT)) {
    log(`port ${BACKEND_PORT} pehle se busy hai — usi backend ko use kar rahe hain`);
    return;
  }

  const dataDir = app.getPath("userData");
  const env = {
    ...process.env,
    EASYLYF_DATA_DIR: dataDir,
    EASYLYF_PORT: String(BACKEND_PORT),
    PYTHONUNBUFFERED: "1",
    PYTHONUTF8: "1",
  };

  let command;
  let args;
  let cwd;

  if (fs.existsSync(BACKEND_EXE)) {
    command = BACKEND_EXE;
    args = [];
    cwd = path.dirname(BACKEND_EXE);
  } else if (isDev) {
    // Dev fallback — bina PyInstaller build ke bhi app chal jaaye
    log("backend .exe nahi mila, python se chala rahe hain (dev mode)");
    command = process.env.EASYLYF_PYTHON || "python";
    args = ["run_server.py"];
    cwd = BACKEND_DIR;
  } else {
    throw new Error(`Backend executable nahi mila:\n${BACKEND_EXE}`);
  }

  log("backend start:", command);
  backendProcess = spawn(command, args, { cwd, env, windowsHide: true });

  backendProcess.stdout.on("data", (d) => process.stdout.write(`[backend] ${d}`));
  backendProcess.stderr.on("data", (d) => process.stderr.write(`[backend] ${d}`));
  backendProcess.on("exit", (code) => {
    log(`backend process exit (code ${code})`);
    backendProcess = null;
  });
  backendProcess.on("error", (err) => log("backend spawn error:", err.message));
}

function stopBackend() {
  if (!backendProcess || backendProcess.killed) return;
  const pid = backendProcess.pid;
  backendProcess = null;
  try {
    if (process.platform === "win32") {
      // Windows par uvicorn child processes bhi maarne padte hain (/t = tree)
      spawnSync("taskkill", ["/pid", String(pid), "/f", "/t"], { windowsHide: true });
    } else {
      process.kill(pid, "SIGTERM");
    }
    log("backend band kar diya");
  } catch (err) {
    log("backend kill fail:", err.message);
  }
}

// ──────────────────────── Window ────────────────────────

async function createWindow() {
  const devUrl = process.env.EASYLYF_DEV_URL; // e.g. http://localhost:3001 (next dev)
  let appUrl;

  if (devUrl) {
    appUrl = devUrl;
    log("dev URL load kar rahe hain:", appUrl);
  } else {
    staticServer = await startStaticServer(FRONTEND_OUT, FRONTEND_PORT);
    appUrl = `http://127.0.0.1:${staticServer.port}/`;
    log("frontend serve ho raha hai:", appUrl);
  }

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 640,
    title: "easyLyf",
    icon: fs.existsSync(ICON) ? ICON : undefined,
    backgroundColor: "#0a0e1a",
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      spellcheck: false,
    },
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());

  // Voice input ke liye mic permission — warna getUserMedia silently deny ho jaata hai
  mainWindow.webContents.session.setPermissionRequestHandler((_wc, permission, callback) => {
    callback(permission === "media" || permission === "notifications");
  });

  // Bahar ke links default browser me kholo, app window me nahi
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(appUrl.slice(0, appUrl.lastIndexOf("/")))) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });

  mainWindow.on("close", (event) => {
    if (MINIMIZE_TO_TRAY && !isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  log("window banaya, URL load kar rahe hain...");
  await mainWindow.loadURL(appUrl);
  log("window load ho gaya");
}

function createTray() {
  if (!fs.existsSync(ICON)) return;

  try {
    buildTray();
  } catch (err) {
    // Tray optional hai — fail ho to app normal chalti rahe
    log("tray banane me dikkat:", err.message);
  }
}

function buildTray() {
  tray = new Tray(ICON);
  tray.setToolTip("easyLyf");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      {
        label: "easyLyf kholo",
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          }
        },
      },
      { type: "separator" },
      {
        label: "Quit",
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ])
  );
  tray.on("double-click", () => mainWindow && mainWindow.show());
}

// ──────────────────────── Lifecycle ────────────────────────

app.whenReady().then(async () => {
  if (process.platform === "win32") app.setAppUserModelId("com.vraj.easylyf");
  if (OPEN_AT_LOGIN) app.setLoginItemSettings({ openAtLogin: true });

  try {
    await startBackend();
    await createWindow();
    createTray();

    const ready = await waitForBackend(BACKEND_PORT);
    if (!ready) {
      dialog.showMessageBox(mainWindow, {
        type: "warning",
        title: "Backend start nahi hua",
        message: `Backend http://127.0.0.1:${BACKEND_PORT} par respond nahi kar raha.`,
        detail:
          "Logs check karo: %APPDATA%/easyLyf/logs/app.log\n" +
          "Aksar wajah: internet band hai (Neon/Mongo cloud DB) ya .env missing hai.",
      });
    } else {
      log("backend ready");
    }
  } catch (err) {
    dialog.showErrorBox("easyLyf start nahi ho paayi", String(err && err.message ? err.message : err));
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on("window-all-closed", () => {
  log("window-all-closed");
  if (!MINIMIZE_TO_TRAY) app.quit();
});

app.on("before-quit", () => {
  isQuitting = true;
});

app.on("will-quit", () => {
  stopBackend();
  if (staticServer) staticServer.close();
});

process.on("exit", stopBackend);
process.on("SIGINT", () => {
  stopBackend();
  process.exit(0);
});
