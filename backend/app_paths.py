"""
Runtime path helper.

Dev me sab kuch `backend/` folder ke andar hi rehta hai (jaisa pehle tha).
Packaged desktop app (PyInstaller + Electron) me app `C:\\Program Files\\...` me
install hoti hai jo read-only hai — isliye DB aur logs writable user folder me jaate hain.

Electron main process `EASYLYF_DATA_DIR` env var set karta hai (app.getPath('userData')).
Agar wo na mile to `%APPDATA%\\easyLyf` fallback hai.
"""

import os
import sys

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))


def is_frozen() -> bool:
    """True jab code PyInstaller bundle ke andar chal raha ho."""
    return bool(getattr(sys, "frozen", False))


def get_data_dir() -> str:
    """Writable folder jahan easylyf.db aur logs/ rakhe jaayenge."""
    if is_frozen():
        base = os.environ.get("EASYLYF_DATA_DIR")
        if not base:
            appdata = os.environ.get("APPDATA") or os.path.expanduser("~")
            base = os.path.join(appdata, "easyLyf")
    else:
        base = BACKEND_DIR

    os.makedirs(base, exist_ok=True)
    return base


def get_log_dir() -> str:
    log_dir = os.path.join(get_data_dir(), "logs")
    os.makedirs(log_dir, exist_ok=True)
    return log_dir


def get_default_sqlite_url() -> str:
    """DATABASE_URL set na ho tab ka fallback — hamesha writable location."""
    db_path = os.path.join(get_data_dir(), "easylyf.db")
    return "sqlite:///" + db_path.replace("\\", "/")


def get_bundle_dir() -> str:
    """Wo folder jahan .exe / source rakha hai — .env yahin se load hoti hai."""
    if is_frozen():
        return os.path.dirname(sys.executable)
    return BACKEND_DIR
