import json
import asyncio
import os
from services.auth_service import get_current_user
from models.user import User
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from dotenv import load_dotenv
from pydantic import BaseModel
from typing import Optional
import google.generativeai as genai

from db import get_db
from models import Task, Reminder, Event, Category, Transaction, Habit, Goal
from services.mongo_service import create_chat_session, save_message_to_mongo, MongoUnavailableError

load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter(prefix="/api/planner", tags=["Planner"])

class PlannerRequest(BaseModel):
    model: Optional[str] = None
    session_id: Optional[str] = None

# ──────────────────────── Planner System Prompt ────────────────────────

PLANNER_SYSTEM_PROMPT = """You are easyLyf's AI Day Planner — a smart scheduling engine.

Your job: Given all of the user's data (tasks, events, reminders, habits, goals, finances), create an OPTIMIZED day plan.

STRICT RULES:
1. You MUST respond ONLY with valid JSON — no markdown, no backticks, no explanation text.
2. CRITICAL: If a task or habit has a duration mentioned in its 'description' (e.g. '1 hour'), the difference between 'time' and 'end_time' MUST be exactly that long. Do NOT default to 30 minutes. The next item's 'time' MUST be after this 'end_time'.
3. Never overlap fixed events (calendar entries). Schedule tasks in free gaps.
4. Place high-priority tasks in the morning/early afternoon (peak productivity).
5. Include existing habits at their natural times, BUT DO NOT schedule any habit that has "completed_today": true.
6. Add breaks — don't overload the user.
7. Detect conflicts and warn about them.
8. Be culturally aware — support Hindi/Hinglish naturally in greetings.
9. If there are no tasks/events, still create a productive day suggestion.
10. Times must be in 24-hour "HH:MM" format.

RESPONSE JSON STRUCTURE (strictly follow this):
{
  "greeting": "string — friendly greeting based on time of day",
  "summary": "string — 1-line summary of the day",
  "schedule": [
    {
      "time": "HH:MM",
      "end_time": "HH:MM",
      "title": "string",
      "type": "event | task | habit | goal | break | reminder",
      "priority": "high | medium | low | none",
      "source_id": null
    }
  ],
  "warnings": ["string — conflict or overload warnings"],
  "insights": ["string — productivity insights, streak info, etc."],
  "finance_note": "string — brief finance summary for today, or null"
}

ORDER schedule items chronologically. Include 6-12 blocks for a balanced day."""


# ──────────────────────── Data Fetchers ────────────────────────

def _fetch_all_user_data(db: Session, current_user) -> dict:
    """Fetch all relevant user data from every feature module."""
    now = datetime.now()
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    tomorrow_end = today_start + timedelta(days=2)

    # 1. Today's Calendar Events
    events = (
        db.query(Event)
        .filter(Event.user_id == current_user.id, Event.date_time >= today_start, Event.date_time < tomorrow_end)
        .order_by(Event.date_time.asc())
        .all()
    )
    events_data = []
    for e in events:
        cat = db.query(Category).filter(Category.id == e.category_id).first() if e.category_id else None
        events_data.append({
            "id": e.id,
            "title": e.title,
            "date_time": e.date_time.isoformat(),
            "priority": e.priority,
            "category": cat.name if cat else "General",
        })

    # 2. Pending Tasks (all pending, ordered by priority)
    priority_order = {"urgent": 0, "high": 1, "medium": 2, "low": 3}
    tasks = (
        db.query(Task)
        .filter(Task.user_id == current_user.id, Task.status == "pending")
        .all()
    )
    tasks_data = sorted(
        [
            {
                "id": t.id,
                "title": t.title,
                "description": t.description,
                "priority": t.priority,
            }
            for t in tasks
        ],
        key=lambda x: priority_order.get(x["priority"], 2),
    )

    # 3. Pending Reminders (today & upcoming)
    reminders = (
        db.query(Reminder)
        .filter(Reminder.user_id == current_user.id, Reminder.status == "pending", Reminder.reminder_time >= today_start)
        .order_by(Reminder.reminder_time.asc())
        .limit(10)
        .all()
    )
    reminders_data = [
        {
            "id": r.id,
            "title": r.title,
            "reminder_time": r.reminder_time.isoformat(),
        }
        for r in reminders
    ]

    # 4. Active Habits
    habits = (
        db.query(Habit)
        .filter(Habit.user_id == current_user.id, Habit.is_active == True)
        .all()
    )
    today_str = now.strftime("%Y-%m-%d")
    habits_data = []
    for h in habits:
        completed_dates = json.loads(h.completed_dates) if h.completed_dates else []
        habits_data.append({
            "id": h.id,
            "name": h.name,
            "description": h.description,
            "frequency": h.frequency,
            "current_streak": h.current_streak,
            "completed_today": today_str in completed_dates,
        })

    # 5. Active Goals
    goals = (
        db.query(Goal)
        .filter(Goal.user_id == current_user.id)
        .order_by(Goal.created_at.desc())
        .limit(5)
        .all()
    )
    goals_data = [
        {
            "id": g.id,
            "title": g.title,
            "progress": g.progress,
            "due_date": g.due_date,
            "priority": g.priority,
        }
        for g in goals
    ]

    # 6. Today's Financial Summary
    today_transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == current_user.id, Transaction.transaction_date >= today_start)
        .all()
    )
    month_start = datetime(now.year, now.month, 1)
    month_transactions = (
        db.query(Transaction)
        .filter(Transaction.user_id == current_user.id, Transaction.transaction_date >= month_start)
        .all()
    )

    finance_data = {
        "today_expense": sum(t.amount for t in today_transactions if t.type == "expense"),
        "today_income": sum(t.amount for t in today_transactions if t.type == "income"),
        "month_expense": sum(t.amount for t in month_transactions if t.type == "expense"),
        "month_income": sum(t.amount for t in month_transactions if t.type == "income"),
    }

    return {
        "current_time": now.strftime("%A, %Y-%m-%d %H:%M:%S"),
        "events": events_data,
        "tasks": tasks_data,
        "reminders": reminders_data,
        "habits": habits_data,
        "goals": goals_data,
        "finance": finance_data,
    }

# ──────────────────────── Main Planner Endpoint ────────────────────────

@router.post("/")
async def plan_my_day(request: Optional[PlannerRequest] = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Fetches all user data, sends to Gemini with a Day Planner prompt,
    and streams a structured day plan response.
    """
    # 1. Handle session and store user message
    session_id = request.session_id if request else None
    try:
        if not session_id:
            session_id = create_chat_session(title="Day Planner", user_id=current_user.uuid)

        session_id = save_message_to_mongo(session_id, role="user", message="Plan my day", user_id=current_user.uuid)
    except MongoUnavailableError as e:
        print(f"[Planner] Mongo unavailable, cannot start/save session: {e}")
        raise HTTPException(status_code=503, detail="Chat storage is temporarily unavailable. Please try again in a moment.")

    # 2. Fetch everything
    user_data = _fetch_all_user_data(db, current_user)

    # 3. Build the prompt
    user_prompt = f"""Here is the user's complete data for today ({user_data['current_time']}):

CALENDAR EVENTS:
{json.dumps(user_data['events'], indent=2) if user_data['events'] else 'No events scheduled.'}

PENDING TASKS:
{json.dumps(user_data['tasks'], indent=2) if user_data['tasks'] else 'No pending tasks.'}

REMINDERS:
{json.dumps(user_data['reminders'], indent=2) if user_data['reminders'] else 'No pending reminders.'}

HABITS:
{json.dumps(user_data['habits'], indent=2) if user_data['habits'] else 'No habits tracked.'}
(CRITICAL: DO NOT schedule any habit where "completed_today" is true! They are already done. You can praise the user for completing them in your insights.)

GOALS:
{json.dumps(user_data['goals'], indent=2) if user_data['goals'] else 'No goals set.'}

FINANCE:
- Today's expenses: ₹{user_data['finance']['today_expense']}
- Today's income: ₹{user_data['finance']['today_income']}
- This month's expenses: ₹{user_data['finance']['month_expense']}
- This month's income: ₹{user_data['finance']['month_income']}

Create an optimized day plan. Respond with ONLY valid JSON."""

    # 3. Call Gemini
    models_to_try = []
    if request and request.model:
        models_to_try.append(request.model)
    else:
        models_to_try.extend(["gemini-1.5-flash", "gemini-2.0-flash"])
        
    reply_text = ""
    last_error = None

    for model_name in models_to_try:
        try:
            model = genai.GenerativeModel(
                model_name=model_name,
                system_instruction=PLANNER_SYSTEM_PROMPT,
                generation_config={"response_mime_type": "application/json"}
            )

            response = await model.generate_content_async(user_prompt)

            # Extract text from response
            reply_text = ""
            if response and hasattr(response, 'candidates') and response.candidates:
                parts = response.candidates[0].content.parts
                for p in parts:
                    part_dict = type(p).to_dict(p)
                    if 'text' in part_dict and part_dict['text']:
                        reply_text += part_dict['text']

            last_error = None
            print(f"[Planner] Success with model: {model_name}")
            break  # Success — exit the retry loop

        except Exception as model_err:
            last_error = model_err
            print(f"[Planner] Model {model_name} failed: {model_err}")
            continue  # Try next model

    # If all models failed, return error
    if last_error is not None:
        error_msg = str(last_error)
        print(f"[Planner Error] All models failed: {error_msg}")
        if "429" in error_msg or "quota" in error_msg.lower():
            error_msg = "API rate limit reached. Please wait a minute and try again."
        captured_msg = error_msg
        async def error_stream():
            yield f"data: {json.dumps({'type': 'error', 'message': captured_msg})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        return StreamingResponse(error_stream(), media_type="text/event-stream")

    try:
        # Parse the JSON (strip markdown code fences if Gemini adds them)
        clean_text = reply_text.strip()
        if clean_text.startswith("```"):
            lines = clean_text.split("\n")
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines[-1].strip() == "```":
                lines = lines[:-1]
            clean_text = "\n".join(lines)

        plan_data = json.loads(clean_text)

        # Save to DB
        try:
            save_message_to_mongo(session_id, role="assistant", message=json.dumps(plan_data), user_id=current_user.uuid)
        except MongoUnavailableError as e:
            print(f"[Planner] Mongo unavailable, could not save plan to history: {e}")

        # 4. Stream response via SSE
        async def event_stream():
            yield f"data: {json.dumps({'type': 'session', 'session_id': session_id})}\n\n"
            yield f"data: {json.dumps({'type': 'plan', 'data': plan_data})}\n\n"
            await asyncio.sleep(0.05)
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

        return StreamingResponse(event_stream(), media_type="text/event-stream")

    except json.JSONDecodeError:
        # If JSON parsing fails, return a clean error instead of displaying raw text
        async def fallback_stream():
            yield f"data: {json.dumps({'type': 'error', 'message': 'The AI generated an incomplete response. Please try again.'})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        return StreamingResponse(fallback_stream(), media_type="text/event-stream")

    except Exception as e:
        error_msg = str(e)
        print(f"[Planner Error] {error_msg}")
        
        # User-friendly message for rate limits
        if "429" in error_msg or "quota" in error_msg.lower():
            error_msg = "API rate limit reached. Please wait a minute and try again."
        
        captured_msg = error_msg  # Capture for generator scope
        async def error_stream():
            yield f"data: {json.dumps({'type': 'error', 'message': captured_msg})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
        return StreamingResponse(error_stream(), media_type="text/event-stream")
