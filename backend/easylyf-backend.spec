# -*- mode: python ; coding: utf-8 -*-
"""
PyInstaller spec for the easyLyf backend.

Build:
    cd backend
    pyinstaller easylyf-backend.spec --noconfirm

Output:
    backend/dist/easylyf-backend/easylyf-backend.exe

--onedir use kiya hai (--onefile nahi) — onefile har launch par temp me
extract karta hai jisse app 10-20 sec slow start hoti hai.
"""

from PyInstaller.utils.hooks import collect_all, collect_submodules

datas = []
binaries = []
hiddenimports = []

# Global Python me tensorflow/cv2/pandas/scipy jaisi bhaari libraries installed hain.
# collect_all() unhe transitively kheench leta hai (1.9 GB bundle!). easyLyf ko inki
# zarurat nahi — explicitly exclude karo. Bundle ~350 MB reh jaata hai.
EXCLUDES = [
    "tensorflow",
    "tensorboard",
    "keras",
    "torch",
    "cv2",
    "pandas",
    "scipy",
    "sklearn",
    "pyarrow",
    "bokeh",
    "plotly",
    "selenium",
    "matplotlib",
    # NOTE: `googleapiclient` yahan mat daalna — google.generativeai/client.py isko
    # hard import karta hai (guarded nahi hai). Exclude karne par app boot par crash hoti hai.
    "IPython",
    "notebook",
    "jupyter",
    "tkinter",
    "PyQt5",
    "PyQt6",
    "PySide2",
    "PySide6",
    "pytest",
    "sympy",
    "numba",
    "llvmlite",
    "h5py",
    "PIL",
]

# Ye packages runtime par dynamically import karte hain — PyInstaller inhe apne aap nahi dhoondh paata.
# NOTE: `mem0` ko collect_all me mat daalna — wo apni saari optional AI deps kheench laata hai.
for pkg in [
    "google.generativeai",
    "google.ai.generativelanguage",
    "google.api_core",
    "grpc",
    "pymongo",
    "bson",
    "dns",
    "passlib",
    "twilio",
    "apscheduler",
    "sse_starlette",
]:
    try:
        pkg_datas, pkg_binaries, pkg_hidden = collect_all(pkg)
        datas += pkg_datas
        binaries += pkg_binaries
        hiddenimports += pkg_hidden
    except Exception as exc:  # package installed na ho to build ruke nahi
        print(f"[spec] skip {pkg}: {exc}")

hiddenimports += [
    "uvicorn.logging",
    "uvicorn.loops",
    "uvicorn.loops.auto",
    "uvicorn.protocols",
    "uvicorn.protocols.http",
    "uvicorn.protocols.http.auto",
    "uvicorn.protocols.websockets",
    "uvicorn.protocols.websockets.auto",
    "uvicorn.lifespan",
    "uvicorn.lifespan.on",
    "passlib.handlers.bcrypt",
    "sqlalchemy.dialects.postgresql",
    "sqlalchemy.dialects.sqlite",
    "psycopg2",
    "jwt",
    "mem0",  # collect_all ke bina — sirf HTTP client chahiye
]

# collect_all ke through aayi hui excluded packages ki entries hata do
def _keep(entry):
    dest = entry[0].replace("\\", "/").lower()
    return not any(
        dest == mod.lower() or dest.startswith(mod.lower() + "/") or dest.startswith(mod.lower() + ".")
        for mod in EXCLUDES
    )


datas = [d for d in datas if _keep(d)]
binaries = [b for b in binaries if _keep(b)]
hiddenimports = [h for h in hiddenimports if not any(h == m or h.startswith(m + ".") for m in EXCLUDES)]

# App ke apne modules — inhe explicitly include karo
hiddenimports += collect_submodules("routes")
hiddenimports += collect_submodules("models")
hiddenimports += collect_submodules("services")
hiddenimports += collect_submodules("schemas")
hiddenimports += collect_submodules("db")

a = Analysis(
    ["run_server.py"],
    pathex=["."],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=EXCLUDES,
    noarchive=False,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name="easylyf-backend",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=True,  # Electron isko windowsHide ke saath spawn karta hai, window dikhegi nahi
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)

coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name="easylyf-backend",
)
