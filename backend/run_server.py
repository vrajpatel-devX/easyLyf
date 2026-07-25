"""
Desktop app ka backend entrypoint.

Electron main process isko child process ki tarah spawn karta hai.
Dev me bhi chala sakte ho:  python run_server.py
"""

import os
import sys

from app_paths import get_bundle_dir, get_data_dir, is_frozen

# PyInstaller bundle me cwd kuch bhi ho sakta hai (jahan se .exe launch hua).
# Isse pehle fix karo, warna .env aur relative paths miss ho jaate hain.
BUNDLE_DIR = get_bundle_dir()
os.chdir(BUNDLE_DIR)

if BUNDLE_DIR not in sys.path:
    sys.path.insert(0, BUNDLE_DIR)

# .env ko explicitly bundle folder se load karo (cwd par bharosa mat karo).
from dotenv import load_dotenv  # noqa: E402

load_dotenv(os.path.join(BUNDLE_DIR, ".env"))

HOST = os.getenv("EASYLYF_HOST", "127.0.0.1")
PORT = int(os.getenv("EASYLYF_PORT", "8000"))


def main() -> None:
    import uvicorn

    print(f"[easyLyf] frozen={is_frozen()}")
    print(f"[easyLyf] bundle dir : {BUNDLE_DIR}")
    print(f"[easyLyf] data dir   : {get_data_dir()}")
    print(f"[easyLyf] listening  : http://{HOST}:{PORT}")

    from main import app  # noqa: WPS433 — import ke waqt hi DB/scheduler boot hota hai

    uvicorn.run(app, host=HOST, port=PORT, log_level="info")


if __name__ == "__main__":
    main()
