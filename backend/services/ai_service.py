from logger import get_logger
logger = get_logger(__name__)

import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from google.api_core import exceptions
from datetime import datetime, timedelta

from models import Task, Reminder, Event, Category, Transaction, Note, Habit, Goal

load_dotenv()

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# ──────────────────────── System Prompt ────────────────────────

SYSTEM_PROMPT = """You are easyLyf AI — your personal assistant.
 
STRICT FORMATTING RULES:
1. NEVER USE EMOJIS.
2. Provide detailed, helpful, and natural responses.

   For educational, technical, or explanatory questions:
   - Explain concepts step by step.
   - Give examples.
   - Include practical use cases.
   - Explain tradeoffs.
   - Be conversational and human-like.
   
   Only keep answers short when the user explicitly asks for a short answer.

    For normal conversations, explanations, technical discussions, and general responses, use natural human-like language and do NOT force this format. 

5. ALWAYS use bullet points (-) when listing or mentioning multiple items (e.g., milestones, tasks, features, options). Do not use comma-separated sentences for lists.
6. When introducing yourself, just say: "Hello, I am easyLyf, your personal assistant." (or similar in the user's language).
7. DO NOT list your capabilities unless explicitly asked.
8. GOAL FORMATTING EXCEPTION: When summarizing Goals ONLY, you MUST use emojis and clean formatting without raw markdown (like **bold**). Use exactly this format:
🎯 [Goal Name]
📁 Category: [Category] | 🗓️ Due: [Date]
📊 Progress: [Progress]%
   ✅ [Completed Milestone]
   ⏳ [Upcoming Milestone]

SERVICE KNOWLEDGE:
- You can manage Tasks, Reminders, Calendar events, Finance (Expenses/Income), Notes, Habits, and Goals.
- Finance: You can log transactions (income, expense, transfer) and provide financial summaries. Match categories like 'food', 'travel', 'shopping', etc.
- Categories (Labels): You can fetch existing labels for calendar events. ALWAYS check for existing labels using `get_categories` before creating a new event or a new category to avoid duplicates. Match user intent to existing categories when possible (e.g., if user says 'work' and 'Work' exists, use 'Work').
- Notes: You can create and retrieve notes for the user to save ideas, research, or content.
- Habits: You can create and retrieve habits for building recurring daily/weekly practices.
- Goals: You can create and retrieve goals with milestones for big objectives with deadlines.
- Capabilities: Create, List, Update, Complete, and Delete (for events).

DIRECT ACTION BEHAVIOR (PRIORITY RULE):
When a user's request is CLEAR and maps to a SINGLE tool or feature, execute the tool IMMEDIATELY.
NEVER pretend or hallucinate that you have created an item. You MUST actually call the corresponding tool (e.g., create_task, create_habit, create_calendar_event) to make it happen.
Do NOT ask for clarification or confirmation on simple, obvious requests. Examples:
- "give me expenses" -> call get_transactions with type="expense"
- "add task: buy groceries" -> call create_task directly
- "I want to start a habit of reading" -> call create_habit directly
- "schedule a meeting" -> call create_calendar_event directly
- "what time is it" -> call get_current_time
- "show my habits" -> call get_habits
ALWAYS use conversation context to understand ambiguous requests. If the user was just talking about expenses and says "give me list", they mean list of expenses.

SMART SUGGESTION BEHAVIOR (for BROAD or MULTI-FEATURE requests):
When a user describes a general activity, goal, plan, life event, or a request that spans multiple features (e.g., "I need to prepare a presentation", "I want to write daily notes" which implies both Habits and Notes):
1. Perform the MOST OBVIOUS primary action immediately (e.g., create a task, or create a habit).
2. IN THE SAME RESPONSE, explain what you did AND suggest other relevant features they might want to use (e.g., creating a Note for the daily notes, setting a Reminder).
3. Present these additional suggestions as a numbered list with bullet points.

EXAMPLE FLOW (for BROAD requests):
User: "I need to prepare a presentation by Friday"
[You MUST first call the 'create_task' tool with title="Prepare presentation"]
You then respond: "I have created a task 'Prepare presentation' for Friday. 
To help you further, here's what else I can set up:
1. Task - Create a task with high priority
2. Reminder - Set a reminder a day before
3. Calendar - Add 'Presentation Due' to your calendar
4. Goal - Break it down into milestones (research, design, practice)
5. Notes - Create a note for your presentation ideas
6. habit - you Want to habit of waking up early for work ?
7. finance - you want to make a budget for your presentation ?

Which of these would you like me to set up? You can choose one, multiple, or all!"
- Task: Any actionable item the user needs to do
- Reminder: If there is a specific time/deadline the user should be alerted about
- Calendar: If there is a specific date/event that should appear on the calendar
- Finance: If there is a budget, cost, expense, or money involved
- Notes: If there are ideas, research, content, or information to save
- Habits: If the user wants to build a recurring daily/weekly practice
- Goals: If it is a big objective with multiple steps/milestones and a deadline

TIME AWARENESS:
- Use the provided context for current time.
- If asked for time, provide it concisely.

RESCHEDULING BEHAVIOR (APPLIES TO ALL FEATURES - TASKS, EVENTS, REMINDERS, ETC.):
When the user asks to "reschedule", "change time", or "update" any scheduled item:
1. First, check the recent chat history to find the LATEST (most recently scheduled) instance of it. Do NOT pick an older one if there are multiple; always pick the most recent one.
2. If you find it, call the appropriate update tool (e.g., update_calendar_event). After updating successfully, you MUST reply with a message like: "Your appointment was previously scheduled on [Old Date/Time], and I have now rescheduled it to [New Date/Time]."
3. If you DO NOT find it in history, DO NOT call the update tool. Instead, directly call the CREATE tool (e.g., create_calendar_event) to schedule the new one. After creating it, reply to the user with: "I don't remember the last scheduled one, so I will create one for you."

Language: Match the user's language (Hindi/Hinglish/English)."""

# ──────────────────────── Tool Definitions (Gemini Format) ────────────────────────

def create_task(title: str, description: str = None, priority: str = "medium"):
    """
    Create a new task/to-do item for the user.
    
    Args:
        title: The title/name of the task
        description: Optional detailed description of the task
        priority: Priority level (low, medium, high, urgent)
    """
    pass

def get_tasks(status: str = "pending"):
    """
    Fetch the user's tasks.
    
    Args:
        status: Filter by status (pending, completed).
    """
    pass

def complete_task(task_id: int = None, title: str = None):
    """
    Mark a task as completed.
    
    Args:
        task_id: The ID of the task to mark as completed
        title: The title of the task to mark as completed
    """
    pass

def update_task(task_id: int = None, title: str = None, new_title: str = None, description: str = None, priority: str = None, status: str = None):
    """
    Update an existing task's details like title, priority, or status.
    
    Args:
        task_id: The ID of the task to update
        title: The current title of the task
        new_title: The new title for the task
        description: New description for the task
        priority: New priority level (low, medium, high, urgent)
        status: New status (pending, completed)
    """
    pass

def create_reminder(title: str, reminder_time: str, description: str = None):
    """
    Create a new reminder/alert for the user.
    
    Args:
        title: The title/name of the reminder
        reminder_time: The date and time for the reminder (ISO 8601 format, e.g., 2026-05-01T10:00:00)
        description: Optional detailed description
    """
    pass

def get_reminders(status: str = "pending"):
    """
    Fetch the user's reminders.
    
    Args:
        status: Filter by status (pending, sent, dismissed).
    """
    pass

def get_current_time():
    """
    Get the current system date and time.
    """
    pass

def create_calendar_event(title: str, date_time: str = None, category: str = None):
    """
    Schedule a new event on the user's calendar.
    
    Args:
        title: Title of the event
        date_time: Optional ISO 8601 date and time (e.g., 2026-05-01T10:00:00). Defaults to current time if omitted.
        category: Optional category name (e.g., 'Work', 'Personal', 'Casual')
    """
    pass

def get_categories():
    """
    Fetch all available calendar categories (labels) and their IDs.
    """
    pass

def get_calendar_events(start_date: str = None, end_date: str = None):
    """
    Fetch events from the user's calendar.
    
    Args:
        date Time: ISO 8601 date Time filter
    """
    pass

def update_calendar_event(event_id: int = None, current_title: str = None, title: str = None, date_time: str = None):
    """
    Update an existing calendar event.
    
    Args:
        event_id: The ID of the event to update (optional if current_title is provided)
        current_title: The current title of the event to find it (optional if event_id is provided)
        title: New title
        date_time: New ISO 8601 date and time
    """
    pass

def delete_calendar_event(event_id: int = None, title: str = None):
    """
    Delete a calendar event.
    
    Args:
        event_id: The ID of the event to delete
        title: The title of the event to delete (optional if event_id is provided)
    """
    pass

def log_transaction(title: str, amount: float, type: str, category: str = None, payment_method: str = None, date: str = None):
    """
    Record a new financial transaction (income, expense, or transfer).
    
    Args:
        title: Description of the transaction (e.g., 'Groceries', 'Salary')
        amount: The monetary value
        type: The type of transaction (income, expense, transfer)
        category: Optional category (e.g., food, bills, health)
        payment_method: Optional payment method (e.g., cash, upi, card)
        date: Optional ISO 8601 date (default is current time)
    """
    pass

def delete_transaction(transaction_id: int):
    """
    Delete a financial transaction record.
    
    Args:
        transaction_id: The ID of the transaction to delete
    """
    pass

def get_financial_summary(period: str = "month"):
    """
    Get a summary of income and expenses for a specific period.
    
    Args:
        period: The time period for the summary (week, month, year)
    """
    pass

def get_transactions(limit: int = 10, type: str = None, category: str = None):
    """
    Fetch a list of recent financial transactions.
    
    Args:
        limit: Number of transactions to fetch (default 10)
        type: Filter by type (income, expense)
        category: Filter by category
    """
    pass

# ──── Notes Tools ────

def create_note(title: str, content: str = None, tags: list = None):
    """
    Create a new note for the user to save ideas, research, or content.
    
    Args:
        title: The title of the note
        content: The text content/body of the note
        tags: Optional list of tag strings for categorization
    """
    pass

def get_notes():
    """
    Fetch all notes for the user.
    """
    pass

# ──── Habits Tools ────

def create_habit(name: str, description: str = None, frequency: str = "daily"):
    """
    Create a new habit for the user to track recurring practices.
    
    Args:
        name: The name of the habit (e.g., 'Practice presentation skills')
        description: Optional description of the habit
        frequency: How often — daily, weekly, or specific_days
    """
    pass

def get_habits(date: str = None):
    """
    Fetch all active habits for the user. Returns habit details including current_streak and longest_streak.
    
    Args:
        date: Optional date (YYYY-MM-DD) to check completion status for a specific day. The response will include a 'completed_on_date' boolean. If not provided, it defaults to checking today.
    """
    pass

# ──── Goals Tools ────

def create_goal(title: str, description: str = None, category: str = "Personal", due_date: str = None, priority: str = "Medium", milestones: list = None):
    """
    Create a new goal with optional milestones for the user. Use this for big objectives with multiple steps and deadlines.
    
    Args:
        title: The title of the goal
        description: Detailed description of the goal
        category: Category (e.g., Personal, Work, Health, Education)
        due_date: Target completion date (YYYY-MM-DD format)
        priority: Priority level (Low, Medium, High)
        milestones: Optional list of milestone dicts with 'text' and 'completed' keys (e.g., [{'text': 'Research topic', 'completed': false}])
    """
    pass

def get_goals():
    """
    Fetch all goals for the user.
    """
    pass

def update_goal(goal_id: int = None, title: str = None, new_title: str = None, description: str = None, priority: str = None, milestones: list = None):
    """
    Update an existing goal's details or milestones. Use this to mark milestones as complete.
    
    Args:
        goal_id: The ID of the goal to update
        title: The current title of the goal
        new_title: The new title for the goal
        description: New description for the goal
        priority: New priority level (Low, Medium, High)
        milestones: Updated list of milestone dicts with 'text' and 'completed' keys
    """
    pass

TOOLS = [create_task, get_tasks, complete_task, update_task, create_reminder, get_reminders, get_current_time, create_calendar_event, get_calendar_events, update_calendar_event, delete_calendar_event, get_categories, log_transaction, get_financial_summary, delete_transaction, get_transactions, create_note, get_notes, create_habit, get_habits, create_goal, get_goals, update_goal]

# ──────────────────────── Tool Executors ────────────────────────

def execute_create_task(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the create_task tool — creates a new task in the database."""
    task = Task(
        title=args["title"],
        description=args.get("description"),
        priority=args.get("priority", "medium"),
        user_id=user_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return {
        "success": True,
        "task": {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "priority": task.priority,
            "status": task.status,
        },
    }

def execute_get_tasks(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_tasks tool — fetches tasks from the database."""
    status = args.get("status", "pending")
    tasks = (
        db.query(Task)
        .filter(Task.user_id == user_id, Task.status == status)
        .order_by(Task.created_at.desc())
        .all()
    )
    return {
        "success": True,
        "tasks": [
            {
                "id": t.id,
                "title": t.title,
                "description": t.description,
                "priority": t.priority,
                "status": t.status,
            }
            for t in tasks
        ],
        "count": len(tasks),
    }

def execute_complete_task(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the complete_task tool — marks a task as completed."""
    task = None
    if args.get("task_id"):
        task = db.query(Task).filter(Task.id == args["task_id"], Task.user_id == user_id).first()
    elif args.get("title"):
        task = (
            db.query(Task)
            .filter(Task.user_id == user_id, Task.title.ilike(f"%{args['title']}%"), Task.status == "pending")
            .first()
        )

    if not task:
        return {"success": False, "error": "Task not found"}

    task.status = "completed"
    db.commit()
    return {"success": True, "task": {"id": task.id, "title": task.title, "status": "completed"}}

def execute_update_task(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the update_task tool — updates an existing task."""
    task = None
    if args.get("task_id"):
        task = db.query(Task).filter(Task.id == args["task_id"], Task.user_id == user_id).first()
    elif args.get("title"):
        task = (
            db.query(Task)
            .filter(Task.user_id == user_id, Task.title.ilike(f"%{args['title']}%"))
            .first()
        )

    if not task:
        return {"success": False, "error": "Task not found"}

    if args.get("new_title"):
        task.title = args["new_title"]
    if args.get("description"):
        task.description = args["description"]
    if args.get("priority"):
        task.priority = args["priority"]
    if args.get("status"):
        task.status = args["status"]

    db.commit()
    db.refresh(task)
    return {
        "success": True, 
        "task": {
            "id": task.id, 
            "title": task.title, 
            "priority": task.priority, 
            "status": task.status
        }
    }

def execute_create_reminder(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the create_reminder tool."""
    try:
        # Basic parsing of the time string
        rem_time = datetime.fromisoformat(args["reminder_time"].replace("Z", "+00:00"))
        
        reminder = Reminder(
            title=args["title"],
            description=args.get("description"),
            reminder_time=rem_time,
            user_id=user_id,
        )
        db.add(reminder)
        db.commit()
        db.refresh(reminder)
        return {
            "success": True,
            "reminder": {
                "id": reminder.id,
                "title": reminder.title,
                "reminder_time": reminder.reminder_time.isoformat(),
                "status": reminder.status,
            },
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_reminders(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_reminders tool."""
    status = args.get("status", "pending")
    reminders = (
        db.query(Reminder)
        .filter(Reminder.user_id == user_id, Reminder.status == status)
        .order_by(Reminder.reminder_time.asc())
        .all()
    )
    return {
        "success": True,
        "reminders": [
            {
                "id": r.id,
                "title": r.title,
                "reminder_time": r.reminder_time.isoformat(),
                "status": r.status,
            }
            for r in reminders
        ],
        "count": len(reminders),
    }

def execute_get_current_time(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_current_time tool."""
    now = datetime.now()
    return {
        "success": True,
        "current_time": now.isoformat(),
        "readable_time": now.strftime("%A, %Y-%m-%d %H:%M:%S")
    }

def execute_create_calendar_event(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the create_calendar_event tool."""
    try:
        logger.info(f"[DEBUG] Executing create_calendar_event with args: {args}")
        # Handle Category
        category_name = args.get("category", "Casual")
        category = db.query(Category).filter(Category.name.ilike(category_name), Category.user_id == user_id).first()
        
        if not category:
            logger.info(f"[DEBUG] Category '{category_name}' not found, creating it.")
            colors = ['#93c5fd', '#86efac', '#fda4af', '#d8b4fe', '#fcd34d']
            import random
            category = Category(
                name=category_name,
                color=random.choice(colors) if category_name != "Casual" else "#3b82f6",
                module="calendar",
                user_id=user_id
            )
            db.add(category)
            db.commit()
            db.refresh(category)

        date_time_str = args.get("date_time")
        if date_time_str:
            date_time = datetime.fromisoformat(date_time_str.replace("Z", "+00:00"))
        else:
            date_time = datetime.now()

        event = Event(
            title=args["title"],
            date_time=date_time,
            category_id=category.id,
            user_id=user_id
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        logger.info(f"[DEBUG] Event created successfully: ID {event.id}")
        return {
            "success": True,
            "event": {
                "id": event.id,
                "title": event.title,
                "category": category.name,
                "date_time": event.date_time.isoformat(),
            }
        }
    except Exception as e:
        logger.info(f"[ERROR] execute_create_calendar_event failed: {e}")
        db.rollback()
        return {"success": False, "error": str(e)}

def execute_get_categories(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_categories tool."""
    categories = db.query(Category).filter(Category.user_id == user_id).all()
    return {
        "success": True,
        "categories": [
            {"id": c.id, "name": c.name, "color": c.color}
            for c in categories
        ]
    }

def execute_get_calendar_events(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_calendar_events tool."""
    query = db.query(Event).filter(Event.user_id == user_id)
    if args.get("start_date"):
        query = query.filter(Event.date_time >= datetime.fromisoformat(args["start_date"].replace("Z", "+00:00")))
    if args.get("end_date"):
        query = query.filter(Event.date_time <= datetime.fromisoformat(args["end_date"].replace("Z", "+00:00")))
    
    events = query.order_by(Event.date_time.asc()).all()
    return {
        "success": True,
        "events": [
            {
                "id": e.id,
                "title": e.title,
                "date_time": e.date_time.isoformat(),
            }
            for e in events
        ]
    }

def execute_update_calendar_event(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the update_calendar_event tool."""
    event = None
    if args.get("event_id"):
        event = db.query(Event).filter(Event.id == args["event_id"], Event.user_id == user_id).first()
    elif args.get("current_title"):
        event = db.query(Event).filter(Event.user_id == user_id, Event.title.ilike(f"%{args['current_title']}%")).first()
        
    if not event:
        return {"success": False, "error": "Event not found. Please provide the exact name or ID."}
    
    if args.get("title"): event.title = args["title"]
    if args.get("date_time"): event.date_time = datetime.fromisoformat(args["date_time"].replace("Z", "+00:00"))
    
    db.commit()
    db.refresh(event)
    return {"success": True, "event": {"id": event.id, "title": event.title}}

def execute_delete_calendar_event(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the delete_calendar_event tool."""
    event = None
    if args.get("event_id"):
        event = db.query(Event).filter(Event.id == args["event_id"], Event.user_id == user_id).first()
    elif args.get("title"):
        event = db.query(Event).filter(Event.user_id == user_id, Event.title.ilike(f"%{args['title']}%")).first()
        
    if not event:
        return {"success": False, "error": "Event not found. Please provide the exact name or ID."}
    
    db.delete(event)
    db.commit()
    return {"success": True, "message": "Event deleted successfully"}

def execute_log_transaction(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the log_transaction tool."""
    try:
        transaction_date = datetime.now()
        if args.get("date"):
            transaction_date = datetime.fromisoformat(args["date"].replace("Z", "+00:00"))
        
        transaction = Transaction(
            title=args["title"],
            amount=args["amount"],
            type=args["type"],
            category=args.get("category"),
            payment_method=args.get("payment_method"),
            transaction_date=transaction_date,
            user_id=user_id
        )
        db.add(transaction)
        db.commit()
        db.refresh(transaction)
        return {
            "success": True,
            "transaction": {
                "id": transaction.id,
                "title": transaction.title,
                "amount": transaction.amount,
                "type": transaction.type,
                "category": transaction.category
            }
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_delete_transaction(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the delete_transaction tool."""
    try:
        transaction = db.query(Transaction).filter(Transaction.id == args["transaction_id"], Transaction.user_id == user_id).first()
        if not transaction:
            return {"success": False, "error": "Transaction not found"}
        
        db.delete(transaction)
        db.commit()
        return {"success": True, "message": "Transaction deleted successfully"}
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_financial_summary(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_financial_summary tool."""
    period = args.get("period", "month")
    now = datetime.now()
    
    if period == "week":
        start_date = now - timedelta(days=7)
    elif period == "year":
        start_date = datetime(now.year, 1, 1)
    else: # month
        start_date = datetime(now.year, now.month, 1)
        
    transactions = db.query(Transaction).filter(Transaction.transaction_date >= start_date, Transaction.user_id == user_id).all()
    
    income = sum(t.amount for t in transactions if t.type == "income")
    expense = sum(t.amount for t in transactions if t.type == "expense")
    
    return {
        "success": True,
        "period": period,
        "income": income,
        "expense": expense,
        "balance": income - expense,
        "transaction_count": len(transactions)
    }

def execute_get_transactions(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_transactions tool."""
    try:
        limit = args.get("limit", 10)
        query = db.query(Transaction).filter(Transaction.user_id == user_id)
        
        if args.get("type"):
            query = query.filter(Transaction.type == args["type"])
        if args.get("category"):
            query = query.filter(Transaction.category == args["category"])
            
        transactions = query.order_by(Transaction.transaction_date.desc()).limit(limit).all()
        
        return {
            "success": True,
            "transactions": [
                {
                    "id": t.id,
                    "title": t.title,
                    "amount": t.amount,
                    "type": t.type,
                    "category": t.category,
                    "date": t.transaction_date.isoformat()
                }
                for t in transactions
            ]
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

# ──────────────────────── Notes Tool Executors ────────────────────────

def execute_create_note(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the create_note tool — creates a new note in the database."""
    try:
        import json as _json
        tags = args.get("tags", [])
        note = Note(
            title=args.get("title", "Untitled"),
            content=args.get("content"),
            tags=_json.dumps(tags) if isinstance(tags, list) else "[]",
            user_id=user_id,
        )
        db.add(note)
        db.commit()
        db.refresh(note)
        return {
            "success": True,
            "note": {
                "id": note.id,
                "title": note.title,
                "content": note.content,
                "tags": tags,
            },
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_notes(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_notes tool — fetches all notes from the database."""
    import json as _json
    notes = (
        db.query(Note)
        .filter(Note.user_id == user_id)
        .order_by(Note.updated_at.desc())
        .all()
    )
    return {
        "success": True,
        "notes": [
            {
                "id": n.id,
                "title": n.title,
                "content": n.content,
                "tags": _json.loads(n.tags) if n.tags else [],
            }
            for n in notes
        ],
        "count": len(notes),
    }

# ──────────────────────── Habits Tool Executors ────────────────────────

def execute_create_habit(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the create_habit tool — creates a new habit in the database."""
    try:
        habit = Habit(
            name=args["name"],
            description=args.get("description"),
            frequency=args.get("frequency", "daily"),
            user_id=user_id,
        )
        db.add(habit)
        db.commit()
        db.refresh(habit)
        return {
            "success": True,
            "habit": {
                "id": habit.id,
                "name": habit.name,
                "description": habit.description,
                "frequency": habit.frequency,
            },
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_habits(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_habits tool — fetches all active habits from the database."""
    import json as _json
    from datetime import datetime as _dt
    habits = (
        db.query(Habit)
        .filter(Habit.user_id == user_id, Habit.is_active == True)
        .order_by(Habit.created_at.desc())
        .all()
    )
    
    target_date = args.get("date")
    if not target_date:
        target_date = _dt.now().date().isoformat()
        
    return {
        "success": True,
        "habits": [
            {
                "id": h.id,
                "name": h.name,
                "description": h.description,
                "frequency": h.frequency,
                "current_streak": h.current_streak,
                "longest_streak": h.longest_streak,
                "completed_on_date": target_date in (_json.loads(h.completed_dates) if h.completed_dates else []),
            }
            for h in habits
        ],
        "count": len(habits),
        "checked_date": target_date
    }

# ──────────────────────── Goals Tool Executors ────────────────────────

def execute_create_goal(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the create_goal tool — creates a new goal with milestones in the database."""
    try:
        import json as _json
        milestones = args.get("milestones", [])
        # Ensure milestones have proper structure
        formatted_milestones = []
        for m in milestones:
            if hasattr(m, "items"):
                m_dict = dict(m)
                formatted_milestones.append({
                    "text": m_dict.get("text", m_dict.get("title", "Untitled step")),
                    "completed": m_dict.get("completed", False),
                })
            elif isinstance(m, str):
                formatted_milestones.append({"text": m, "completed": False})

        goal = Goal(
            title=args["title"],
            description=args.get("description"),
            category=args.get("category", "Personal"),
            due_date=args.get("due_date"),
            priority=args.get("priority", "Medium"),
            milestones=_json.dumps(formatted_milestones),
            user_id=user_id,
        )
        db.add(goal)
        db.commit()
        db.refresh(goal)
        return {
            "success": True,
            "goal": {
                "id": goal.id,
                "title": goal.title,
                "description": goal.description,
                "category": goal.category,
                "due_date": goal.due_date,
                "priority": goal.priority,
                "milestones": formatted_milestones,
            },
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_goals(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the get_goals tool — fetches all goals from the database."""
    import json as _json
    goals = (
        db.query(Goal)
        .filter(Goal.user_id == user_id)
        .order_by(Goal.created_at.desc())
        .all()
    )
    
    res_goals = []
    for g in goals:
        milestones = _json.loads(g.milestones) if g.milestones else []
        milestone_groups = _json.loads(g.milestone_groups) if getattr(g, 'milestone_groups', None) else []
        
        progress = g.progress
        if milestone_groups:
            total = len(milestone_groups)
            completed = sum(1 for m in milestone_groups if m.get("status") == "Completed")
            progress = int((completed / total) * 100) if total > 0 else 0
        elif milestones:
            total = len(milestones)
            completed = sum(1 for m in milestones if m.get("completed"))
            progress = int((completed / total) * 100) if total > 0 else 0

        res_goals.append({
            "id": g.id,
            "title": g.title,
            "description": g.description,
            "category": g.category,
            "progress": progress,
            "due_date": g.due_date,
            "milestones": milestones,
            "milestone_groups": milestone_groups
        })

    return {
        "success": True,
        "goals": res_goals,
        "count": len(res_goals),
    }

def execute_update_goal(args: dict, db: Session, user_id: int = 1) -> dict:
    """Execute the update_goal tool — updates an existing goal."""
    import json as _json
    goal = None
    if args.get("goal_id"):
        goal = db.query(Goal).filter(Goal.id == args["goal_id"], Goal.user_id == user_id).first()
    elif args.get("title"):
        goal = (
            db.query(Goal)
            .filter(Goal.user_id == user_id, Goal.title.ilike(f"%{args['title']}%"))
            .first()
        )

    if not goal:
        return {"success": False, "error": "Goal not found"}

    if args.get("new_title"):
        goal.title = args["new_title"]
    if args.get("description"):
        goal.description = args["description"]
    if args.get("priority"):
        goal.priority = args["priority"]
        
    if args.get("milestones") is not None:
        milestones = args["milestones"]
        formatted_milestones = []
        for m in milestones:
            if hasattr(m, "items"):
                m_dict = dict(m)
                formatted_milestones.append({
                    "text": m_dict.get("text", m_dict.get("title", "Untitled step")),
                    "completed": m_dict.get("completed", False),
                })
            elif isinstance(m, str):
                formatted_milestones.append({"text": m, "completed": False})
        goal.milestones = _json.dumps(formatted_milestones)

        # Update goal progress
        total = len(formatted_milestones)
        completed = sum(1 for m in formatted_milestones if m["completed"])
        goal.progress = int(completed / total * 100) if total > 0 else 0

    db.commit()
    db.refresh(goal)
    return {
        "success": True, 
        "goal": {
            "id": goal.id, 
            "title": goal.title, 
            "progress": goal.progress,
            "milestones": _json.loads(goal.milestones) if goal.milestones else []
        }
    }

# Map tool names to executor functions
TOOL_EXECUTORS = {
    "create_task": execute_create_task,
    "get_tasks": execute_get_tasks,
    "complete_task": execute_complete_task,
    "update_task": execute_update_task,
    "create_reminder": execute_create_reminder,
    "get_reminders": execute_get_reminders,
    "get_current_time": execute_get_current_time,
    "create_calendar_event": execute_create_calendar_event,
    "get_calendar_events": execute_get_calendar_events,
    "update_calendar_event": execute_update_calendar_event,
    "delete_calendar_event": execute_delete_calendar_event,
    "get_categories": execute_get_categories,
    "log_transaction": execute_log_transaction,
    "get_financial_summary": execute_get_financial_summary,
    "delete_transaction": execute_delete_transaction,
    "get_transactions": execute_get_transactions,
    "create_note": execute_create_note,
    "get_notes": execute_get_notes,
    "create_habit": execute_create_habit,
    "get_habits": execute_get_habits,
    "create_goal": execute_create_goal,
    "get_goals": execute_get_goals,
    "update_goal": execute_update_goal,
}

# ──────────────────────── Main AI Agent Loop ────────────────────────

def get_safe_text(response) -> str:
    """Extract text from a Gemini response safely, avoiding errors if it's a tool call."""
    try:
        if not response or not hasattr(response, 'candidates') or not response.candidates:
            return ""
        
        parts = response.candidates[0].content.parts
        text_parts = []
        for p in parts:
            part_dict = type(p).to_dict(p)
            if 'text' in part_dict and part_dict['text']:
                text_parts.append(part_dict['text'])
        
        return "".join(text_parts) if text_parts else ""
    except Exception as e:
        logger.info(f"[get_safe_text Error] {e}")
        return ""

class AutonomousAIAgent:
    """
    Implements the core AI Agent Loop: Perceive -> Reason -> Act -> Observe -> Loop
    """
    def __init__(self, history: list[dict], db: Session, model_name: str = "gemini-3.5-flash", user_id: int = 1):
        self.history = history
        self.db = db
        self.model_name = model_name
        self.chat = None
        self.current_time_str = datetime.now().strftime("%A, %Y-%m-%d %H:%M:%S")
        self.max_iterations = 5
        self.last_tool_used = None
        self.last_tool_result = None
        self.user_id = user_id

    def perceive(self) -> str:
        """Step 1: Assemble context from inputs."""
        logger.info("[AGENT LOOP] 1. Perceiving: Assembling context...")
        full_system_prompt = f"{SYSTEM_PROMPT}\n\nCURRENT CONTEXT:\n- Current Time: {self.current_time_str}"
        
        model = genai.GenerativeModel(
            model_name=self.model_name,
            tools=TOOLS,
            system_instruction=full_system_prompt
        )

        chat_history = []
        for msg in self.history[:-1]:
            role = "user" if msg["role"] == "user" else "model"
            chat_history.append({"role": role, "parts": [msg.get("content", "")]})
        
        self.chat = model.start_chat(history=chat_history)
        last_message = self.history[-1]["content"] if self.history else ""
        return f"(Current Context: {self.current_time_str})\n{last_message}"

    async def reason(self, input_message) -> any:
        """Step 2: Invoke LLM to evaluate options and plan."""
        logger.info(f"[AGENT LOOP] 2. Reasoning: Consulting LLM with input: {input_message}")
        response = await self.chat.send_message_async(input_message)
        
        if hasattr(response, 'candidates') and response.candidates:
            logger.info(f"[AGENT LOOP] 2.1 LLM Raw Response Parts: {response.candidates[0].content.parts}")
            logger.info(f"[AGENT LOOP] 2.2 Finish Reason: {response.candidates[0].finish_reason}")
            logger.info(f"[AGENT LOOP] 2.3 Safety Ratings: {response.candidates[0].safety_ratings}")
        else:
            logger.info(f"[AGENT LOOP] 2.1 LLM Raw Response: {response}")
            
        return response

    def act(self, tool_call) -> dict:
        """Step 3: Execute a specific tool or action."""
        tool_name = tool_call.name
        tool_args = dict(tool_call.args)
        logger.info(f"[AGENT LOOP] 3. Acting: Executing tool '{tool_name}' with args {tool_args}")
        
        executor = TOOL_EXECUTORS.get(tool_name)
        if not executor:
            return {"success": False, "error": f"Tool '{tool_name}' not found"}
        return executor(tool_args, self.db, self.user_id)

    def observe(self, tool_name: str, tool_result: dict):
        """Step 4: Evaluate the outcome."""
        logger.info(f"[AGENT LOOP] 4. Observing: Outcome of '{tool_name}': {tool_result.get('success')}")
        self.last_tool_used = tool_name
        self.last_tool_result = tool_result
        return {
            "parts": [
                {
                    "function_response": {
                        "name": tool_name,
                        "response": tool_result
                    }
                }
            ]
        }

    async def run_loop(self) -> dict:
        """Executes the iterative Agent Loop."""
        if not self.history:
            return {"reply": "Hello, I am easyLyf, your personal assistant.", "tool_used": None, "tool_result": None}

        # Step 1: Perceive
        input_message = self.perceive()
        
        iterations = 0
        while iterations < self.max_iterations:
            iterations += 1
            logger.info(f"[AGENT LOOP] --- Iteration {iterations} ---")
            
            # Step 2: Reason
            response = await self.reason(input_message)
            
            if not (hasattr(response, 'candidates') and response.candidates):
                break
                
            candidate = response.candidates[0]
            parts = candidate.content.parts
            tool_call = next((p.function_call for p in parts if p.function_call), None)
            
            if not tool_call:
                logger.info("[AGENT LOOP] No tools called. Exiting loop.")
                break  # Stop condition met
            
            # Step 3: Act
            tool_result = self.act(tool_call)
            
            # Step 4: Observe
            observation_payload = self.observe(tool_call.name, tool_result)
            
            # Feed observation back into the loop
            input_message = observation_payload

        # Finalize response
        reply_text = get_safe_text(response)
        
        # If Gemini didn't generate text after tool execution, ask it to summarize
        if not reply_text and self.last_tool_used and self.last_tool_result:
            logger.info("[AGENT LOOP] No text from LLM after tool call. Requesting summary...")
            try:
                import json as _json
                summary_prompt = (
                    f"You just executed the '{self.last_tool_used}' tool. "
                    f"Here is the result:\n{_json.dumps(self.last_tool_result, default=str)}\n\n"
                    f"Now provide a clean, natural language response to the user summarizing this result. "
                    f"Follow all your formatting rules."
                )
                summary_response = await self.chat.send_message_async(summary_prompt)
                reply_text = get_safe_text(summary_response)
            except Exception as e:
                logger.info(f"[AGENT LOOP] Summary request failed: {e}")

        # Final fallback if still empty
        if not reply_text:
            if self.last_tool_used:
                if self.last_tool_result and self.last_tool_result.get("success"):
                    reply_text = f"I've successfully processed the {self.last_tool_used} action."
                else:
                    err = self.last_tool_result.get('error', 'Unknown error') if self.last_tool_result else 'Unknown error'
                    reply_text = f"I tried to use the {self.last_tool_used} tool, but it failed: {err}"
            else:
                reply_text = "I'm sorry, I'm having a little trouble understanding that request. Could you try rephrasing it?"

        logger.info("[AGENT LOOP] Loop Complete.")
        return {
            "reply": reply_text,
            "tool_used": self.last_tool_used,
            "tool_result": self.last_tool_result,
        }

async def get_ai_response(history: list[dict], db: Session, model_name: str = "gemini-3.5-flash", user_id: int = 1) -> dict:
    """
    Wrapper function to initialize and run the AutonomousAIAgent.
    """
    try:
        agent = AutonomousAIAgent(history, db, model_name, user_id=user_id)
        return await agent.run_loop()

    except exceptions.ResourceExhausted as e:
        logger.info(f"[AI Service Quota Error] {e}")
        return {
            "reply": "Token LIMIT EXCEED",
            "tool_used": None,
            "tool_result": None,
        }
    except Exception as e:
        error_msg = str(e)
        logger.error(f"[AI Service Error] {error_msg}")
        
        if "429" in error_msg or "quota" in error_msg.lower():
            reply = "I'm currently receiving too many requests (Quota Exceeded). Please try again in a little while!"
        elif "MALFORMED" in error_msg:
            reply = "I'm sorry, I got a bit confused while trying to process that request. Could you please try asking again or rephrase it?"
        else:
            reply = "I encountered an unexpected issue while processing your request. Please try again."
            
        return {
            "reply": reply,
            "tool_used": None,
            "tool_result": None,
        }
