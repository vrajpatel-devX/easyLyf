from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import engine, Base
from routes.tasks import router as tasks_router
from routes.chat import router as chat_router

# ──────────────────────── Create Tables ────────────────────────
Base.metadata.create_all(bind=engine)

# ──────────────────────── FastAPI App ────────────────────────
app = FastAPI(
    title="easyLyf API",
    description="Personal AI Operating System — Backend API",
    version="1.0.0",
)

# ──────────────────────── CORS (allow Next.js frontend) ────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────── Register Routes ────────────────────────
app.include_router(tasks_router)
app.include_router(chat_router)


@app.get("/")
def root():
    return {
        "app": "easyLyf API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }
