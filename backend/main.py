from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from db import engine, Base
import models  # Ensure all models are loaded for table creation
from routes.tasks import router as tasks_router
from routes.chat import router as chat_router
from routes.reminders import router as reminders_router
from routes.calendar import router as calendar_router
from routes.categories import router as categories_router
from routes.transactions import router as transactions_router
from routes.finance_meta import router as finance_meta_router
from routes.notes import router as notes_router
from routes.habits import router as habits_router
from routes.goals import router as goals_router
from routes.planner import router as planner_router
from routes.auth import router as auth_router

# ──────────────────────── Start Scheduler ────────────────────────
from scheduler import start_scheduler
start_scheduler()

# ──────────────────────── Create Tables ────────────────────────
Base.metadata.create_all(bind=engine)

# Seed Finance Meta
from db import SessionLocal
from models import FinanceCategory, PaymentMethod
db = SessionLocal()
if not db.query(FinanceCategory).first():
    for name in ["Food", "Transport", "Bills", "Salary", "Shopping", "Entertainment", "Other"]:
        db.add(FinanceCategory(name=name))
if not db.query(PaymentMethod).first():
    for name in ["UPI", "Cash", "Card", "Bank Transfer"]:
        db.add(PaymentMethod(name=name))

# Seed General Categories (Calendar & Notes)
from models import Category
if not db.query(Category).first():
    # Calendar categories
    calendar_defaults = [
        {"name": "Casual", "color": "#3b82f6", "module": "calendar"},
        {"name": "Work", "color": "#ef4444", "module": "calendar"},
        {"name": "Personal", "color": "#10b981", "module": "calendar"},
        {"name": "Urgent", "color": "#f59e0b", "module": "calendar"},
    ]
    for item in calendar_defaults:
        db.add(Category(name=item["name"], color=item["color"], module=item["module"]))
    
    # Initial Notes categories
    note_defaults = [
        {"name": "Personal", "color": "#8b5cf6", "module": "notes"},
        {"name": "Ideas", "color": "#22c55e", "module": "notes"},
        {"name": "Tasks", "color": "#3b82f6", "module": "notes"},
    ]
    for item in note_defaults:
        db.add(Category(name=item["name"], color=item["color"], module=item["module"]))

db.commit()
db.close()

# ──────────────────────── FastAPI App ────────────────────────
app = FastAPI(
    title="easyLyf API",
    description="Personal AI Operating System — Backend API",
    version="1.0.0",
)

# ──────────────────────── CORS (allow Next.js frontend) ────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "http://127.0.0.1:3001"],
    # Desktop app apna static server kisi bhi free port par utha sakta hai —
    # localhost ke saare ports allow karo (backend sirf 127.0.0.1 par bind hota hai).
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ──────────────────────── Register Routes ────────────────────────
app.include_router(tasks_router)
app.include_router(chat_router)
app.include_router(reminders_router)
app.include_router(calendar_router)
app.include_router(categories_router)
app.include_router(transactions_router)
app.include_router(finance_meta_router)
app.include_router(notes_router)
app.include_router(habits_router)
app.include_router(goals_router)
app.include_router(planner_router)
app.include_router(auth_router)


@app.get("/")
def root():
    return {
        "app": "easyLyf API",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }
