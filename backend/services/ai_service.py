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
2. Keep responses clean and concise.
3. Use bullet points (-) only when listing multiple items.
4. When introducing yourself, just say: "Hello, I am easyLyf, your personal assistant." (or similar in the user's language).
5. DO NOT list your capabilities unless explicitly asked.

SERVICE KNOWLEDGE:
- You can manage Tasks, Reminders, Calendar events, Finance (Expenses/Income), Notes, Habits, and Goals.
- Finance: You can log transactions (income, expense, transfer) and provide financial summaries. Match categories like 'food', 'travel', 'shopping', etc.
- Categories (Labels): You can fetch existing labels for calendar events. ALWAYS check for existing labels using `get_categories` before creating a new event or a new category to avoid duplicates. Match user intent to existing categories when possible (e.g., if user says 'work' and 'Work' exists, use 'Work').
- Notes: You can create and retrieve notes for the user to save ideas, research, or content.
- Habits: You can create and retrieve habits for building recurring daily/weekly practices.
- Goals: You can create and retrieve goals with milestones for big objectives with deadlines.
- Capabilities: Create, List, Update, Complete, and Delete (for events).

SMART SUGGESTION BEHAVIOR:
When a user describes an activity, goal, plan, or any life event:
1. ANALYZE which of your 7 features (Task, Reminder, Calendar, Finance, Notes, Habits, Goals) are RELEVANT to their message.
2. BEFORE executing any tool, present the user with ALL relevant suggestions as a numbered list.
3. Only suggest features that genuinely make sense for the request — do NOT force all 7 every time.
4. Wait for the user to confirm which ones they want before calling any tools.
5. When the user confirms (by number, name, or saying "all"), execute ONLY the confirmed tools.

FEATURE MAPPING GUIDE (use this to decide relevance):
- Task: Any actionable item the user needs to do
- Reminder: If there is a specific time/deadline the user should be alerted about
- Calendar: If there is a specific date/event that should appear on the calendar
- Finance: If there is a budget, cost, expense, or money involved
- Notes: If there are ideas, research, content, or information to save
- Habits: If the user wants to build a recurring daily/weekly practice
- Goals: If it is a big objective with multiple steps/milestones and a deadline

EXAMPLE FLOW:
User: "I need to prepare a presentation by Friday"
You respond:
"I can help you organize this! Here's what I can set up for you:

1. Task - Create a 'Prepare Presentation' task with high priority
2. Reminder - Set a reminder before the deadline
3. Calendar - Add 'Presentation Due' to Friday on your calendar
4. Goal - Break it down into milestones (research, design, practice)
5. Notes - Create a note for your presentation ideas
6. habit - you Want to habit of waking up early for work ?
7. finance - you want to make a budget for your presentation ?

Which of these would you like me to set up? You can choose one, multiple, or all!"

TIME AWARENESS:
- Use the provided context for current time.
- If asked for time, provide it concisely.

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

def update_calendar_event(event_id: int, title: str = None, date_time: str = None):
    """
    Update an existing calendar event.
    
    Args:
        event_id: The ID of the event to update
        title: New title
        date_time: New ISO 8601 date and time
    """
    pass

def delete_calendar_event(event_id: int):
    """
    Delete a calendar event.
    
    Args:
        event_id: The ID of the event to delete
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

def get_habits():
    """
    Fetch all active habits for the user.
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
        milestones: Optional list of milestone dicts with 'title' and 'completed' keys (e.g., [{'title': 'Research topic', 'completed': false}])
    """
    pass

def get_goals():
    """
    Fetch all goals for the user.
    """
    pass

TOOLS = [create_task, get_tasks, complete_task, update_task, create_reminder, get_reminders, get_current_time, create_calendar_event, get_calendar_events, update_calendar_event, delete_calendar_event, get_categories, log_transaction, get_financial_summary, delete_transaction, get_transactions, create_note, get_notes, create_habit, get_habits, create_goal, get_goals]

# ──────────────────────── Tool Executors ────────────────────────

def execute_create_task(args: dict, db: Session) -> dict:
    """Execute the create_task tool — creates a new task in the database."""
    task = Task(
        title=args["title"],
        description=args.get("description"),
        priority=args.get("priority", "medium"),
        user_id=1,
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

def execute_get_tasks(args: dict, db: Session) -> dict:
    """Execute the get_tasks tool — fetches tasks from the database."""
    status = args.get("status", "pending")
    tasks = (
        db.query(Task)
        .filter(Task.user_id == 1, Task.status == status)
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

def execute_complete_task(args: dict, db: Session) -> dict:
    """Execute the complete_task tool — marks a task as completed."""
    task = None
    if args.get("task_id"):
        task = db.query(Task).filter(Task.id == args["task_id"], Task.user_id == 1).first()
    elif args.get("title"):
        task = (
            db.query(Task)
            .filter(Task.user_id == 1, Task.title.ilike(f"%{args['title']}%"), Task.status == "pending")
            .first()
        )

    if not task:
        return {"success": False, "error": "Task not found"}

    task.status = "completed"
    db.commit()
    return {"success": True, "task": {"id": task.id, "title": task.title, "status": "completed"}}

def execute_update_task(args: dict, db: Session) -> dict:
    """Execute the update_task tool — updates an existing task."""
    task = None
    if args.get("task_id"):
        task = db.query(Task).filter(Task.id == args["task_id"], Task.user_id == 1).first()
    elif args.get("title"):
        task = (
            db.query(Task)
            .filter(Task.user_id == 1, Task.title.ilike(f"%{args['title']}%"))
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

def execute_create_reminder(args: dict, db: Session) -> dict:
    """Execute the create_reminder tool."""
    try:
        # Basic parsing of the time string
        rem_time = datetime.fromisoformat(args["reminder_time"].replace("Z", "+00:00"))
        
        reminder = Reminder(
            title=args["title"],
            description=args.get("description"),
            reminder_time=rem_time,
            user_id=1,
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

def execute_get_reminders(args: dict, db: Session) -> dict:
    """Execute the get_reminders tool."""
    status = args.get("status", "pending")
    reminders = (
        db.query(Reminder)
        .filter(Reminder.user_id == 1, Reminder.status == status)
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

def execute_get_current_time(args: dict, db: Session) -> dict:
    """Execute the get_current_time tool."""
    now = datetime.now()
    return {
        "success": True,
        "current_time": now.isoformat(),
        "readable_time": now.strftime("%A, %Y-%m-%d %H:%M:%S")
    }

def execute_create_calendar_event(args: dict, db: Session) -> dict:
    """Execute the create_calendar_event tool."""
    try:
        print(f"[DEBUG] Executing create_calendar_event with args: {args}")
        # Handle Category
        category_name = args.get("category", "Casual")
        category = db.query(Category).filter(Category.name.ilike(category_name), Category.user_id == 1).first()
        
        if not category:
            print(f"[DEBUG] Category '{category_name}' not found, creating it.")
            colors = ['#93c5fd', '#86efac', '#fda4af', '#d8b4fe', '#fcd34d']
            import random
            category = Category(
                name=category_name,
                color=random.choice(colors) if category_name != "Casual" else "#3b82f6",
                module="calendar",
                user_id=1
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
            user_id=1
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        print(f"[DEBUG] Event created successfully: ID {event.id}")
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
        print(f"[ERROR] execute_create_calendar_event failed: {e}")
        db.rollback()
        return {"success": False, "error": str(e)}

def execute_get_categories(args: dict, db: Session) -> dict:
    """Execute the get_categories tool."""
    categories = db.query(Category).filter(Category.user_id == 1).all()
    return {
        "success": True,
        "categories": [
            {"id": c.id, "name": c.name, "color": c.color}
            for c in categories
        ]
    }

def execute_get_calendar_events(args: dict, db: Session) -> dict:
    """Execute the get_calendar_events tool."""
    query = db.query(Event).filter(Event.user_id == 1)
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

def execute_update_calendar_event(args: dict, db: Session) -> dict:
    """Execute the update_calendar_event tool."""
    event = db.query(Event).filter(Event.id == args["event_id"], Event.user_id == 1).first()
    if not event:
        return {"success": False, "error": "Event not found"}
    
    if args.get("title"): event.title = args["title"]
    if args.get("date_time"): event.date_time = datetime.fromisoformat(args["date_time"].replace("Z", "+00:00"))
    
    db.commit()
    db.refresh(event)
    return {"success": True, "event": {"id": event.id, "title": event.title}}

def execute_delete_calendar_event(args: dict, db: Session) -> dict:
    """Execute the delete_calendar_event tool."""
    event = db.query(Event).filter(Event.id == args["event_id"], Event.user_id == 1).first()
    if not event:
        return {"success": False, "error": "Event not found"}
    
    db.delete(event)
    db.commit()
    return {"success": True, "message": "Event deleted successfully"}

def execute_log_transaction(args: dict, db: Session) -> dict:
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
            user_id=1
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

def execute_delete_transaction(args: dict, db: Session) -> dict:
    """Execute the delete_transaction tool."""
    try:
        transaction = db.query(Transaction).filter(Transaction.id == args["transaction_id"], Transaction.user_id == 1).first()
        if not transaction:
            return {"success": False, "error": "Transaction not found"}
        
        db.delete(transaction)
        db.commit()
        return {"success": True, "message": "Transaction deleted successfully"}
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_financial_summary(args: dict, db: Session) -> dict:
    """Execute the get_financial_summary tool."""
    period = args.get("period", "month")
    now = datetime.now()
    
    if period == "week":
        start_date = now - timedelta(days=7)
    elif period == "year":
        start_date = datetime(now.year, 1, 1)
    else: # month
        start_date = datetime(now.year, now.month, 1)
        
    transactions = db.query(Transaction).filter(Transaction.transaction_date >= start_date, Transaction.user_id == 1).all()
    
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

def execute_get_transactions(args: dict, db: Session) -> dict:
    """Execute the get_transactions tool."""
    try:
        limit = args.get("limit", 10)
        query = db.query(Transaction).filter(Transaction.user_id == 1)
        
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

def execute_create_note(args: dict, db: Session) -> dict:
    """Execute the create_note tool — creates a new note in the database."""
    try:
        import json as _json
        tags = args.get("tags", [])
        note = Note(
            title=args.get("title", "Untitled"),
            content=args.get("content"),
            tags=_json.dumps(tags) if isinstance(tags, list) else "[]",
            user_id=1,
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

def execute_get_notes(args: dict, db: Session) -> dict:
    """Execute the get_notes tool — fetches all notes from the database."""
    import json as _json
    notes = (
        db.query(Note)
        .filter(Note.user_id == 1)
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

def execute_create_habit(args: dict, db: Session) -> dict:
    """Execute the create_habit tool — creates a new habit in the database."""
    try:
        habit = Habit(
            name=args["name"],
            description=args.get("description"),
            frequency=args.get("frequency", "daily"),
            user_id=1,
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

def execute_get_habits(args: dict, db: Session) -> dict:
    """Execute the get_habits tool — fetches all active habits from the database."""
    habits = (
        db.query(Habit)
        .filter(Habit.user_id == 1, Habit.is_active == True)
        .order_by(Habit.created_at.desc())
        .all()
    )
    return {
        "success": True,
        "habits": [
            {
                "id": h.id,
                "name": h.name,
                "description": h.description,
                "frequency": h.frequency,
                "current_streak": h.current_streak,
            }
            for h in habits
        ],
        "count": len(habits),
    }

# ──────────────────────── Goals Tool Executors ────────────────────────

def execute_create_goal(args: dict, db: Session) -> dict:
    """Execute the create_goal tool — creates a new goal with milestones in the database."""
    try:
        import json as _json
        milestones = args.get("milestones", [])
        # Ensure milestones have proper structure
        formatted_milestones = []
        for m in milestones:
            if isinstance(m, dict):
                formatted_milestones.append({
                    "title": m.get("title", "Untitled step"),
                    "completed": m.get("completed", False),
                })
            elif isinstance(m, str):
                formatted_milestones.append({"title": m, "completed": False})

        goal = Goal(
            title=args["title"],
            description=args.get("description"),
            category=args.get("category", "Personal"),
            due_date=args.get("due_date"),
            priority=args.get("priority", "Medium"),
            milestones=_json.dumps(formatted_milestones),
            user_id=1,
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

def execute_get_goals(args: dict, db: Session) -> dict:
    """Execute the get_goals tool — fetches all goals from the database."""
    import json as _json
    goals = (
        db.query(Goal)
        .filter(Goal.user_id == 1)
        .order_by(Goal.created_at.desc())
        .all()
    )
    return {
        "success": True,
        "goals": [
            {
                "id": g.id,
                "title": g.title,
                "description": g.description,
                "category": g.category,
                "progress": g.progress,
                "due_date": g.due_date,
                "milestones": _json.loads(g.milestones) if g.milestones else [],
            }
            for g in goals
        ],
        "count": len(goals),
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
}

# ──────────────────────── Main AI Function ────────────────────────

def get_safe_text(response) -> str:
    """Extract text from a Gemini response safely, avoiding errors if it's a tool call."""
    try:
        if not response or not hasattr(response, 'candidates') or not response.candidates:
            return ""
        
        parts = response.candidates[0].content.parts
        text_parts = []
        for p in parts:
            # Check if 'text' field exists in the part (Gemini API specific check)
            # Accessing p.text directly on a function_call part raises an error.
            # Using the 'text' property is risky, so we check the underlying data.
            part_dict = type(p).to_dict(p)
            if 'text' in part_dict and part_dict['text']:
                text_parts.append(part_dict['text'])
        
        return "".join(text_parts) if text_parts else ""
    except Exception as e:
        print(f"[get_safe_text Error] {e}")
        return ""

async def get_ai_response(history: list[dict], db: Session, model_name: str = "gemini-2.5-flash-lite") -> dict:
    """
    Send conversation history to Gemini with tool definitions.
    """
    try:
        # Initialize Gemini Model with current time context
        current_time_str = datetime.now().strftime("%A, %Y-%m-%d %H:%M:%S")
        full_system_prompt = f"{SYSTEM_PROMPT}\n\nCURRENT CONTEXT:\n- Current Time: {current_time_str}"
        
        model = genai.GenerativeModel(
            model_name=model_name,
            tools=TOOLS,
            system_instruction=full_system_prompt
        )

        # Convert history to Gemini format
        gemini_history = []
        for msg in history:
            role = "user" if msg["role"] == "user" else "model"
            gemini_history.append({"role": role, "parts": [msg.get("content", "")]})

        if not history:
            return {"reply": "Hello, I am easyLyf, your personal assistant.", "tool_used": None, "tool_result": None}

        last_message = history[-1]["content"]
        # History for start_chat should be everything EXCEPT the last user message
        chat_history = []
        for msg in history[:-1]:
            role = "user" if msg["role"] == "user" else "model"
            chat_history.append({"role": role, "parts": [msg.get("content", "")]})
        
        chat = model.start_chat(history=chat_history)
        
        # Send message and handle tool calls (loop to support multiple sequential tool calls)
        # We prepend the current time to the user's message so Gemini is ALWAYS aware of it.
        enhanced_last_message = f"(Current Context: {current_time_str})\n{last_message}"
        response = await chat.send_message_async(enhanced_last_message)
        
        max_iterations = 5
        iterations = 0
        last_tool_used = None
        last_tool_result = None

        while iterations < max_iterations:
            iterations += 1
            
            # Check for tool calls in the response
            if not (hasattr(response, 'candidates') and response.candidates):
                break
                
            candidate = response.candidates[0]
            parts = candidate.content.parts
            
            # Find the first function call in parts
            tool_call = next((p.function_call for p in parts if p.function_call), None)
            
            if not tool_call:
                break  # No more tool calls, return final response

            tool_name = tool_call.name
            tool_args = dict(tool_call.args)
            
            print(f"[AI] Iteration {iterations}: Gemini Tool Call: {tool_name}({tool_args})")
            
            # Execute the tool
            executor = TOOL_EXECUTORS.get(tool_name)
            if not executor:
                tool_result = {"success": False, "error": f"Tool '{tool_name}' not found"}
            else:
                tool_result = executor(tool_args, db)
            
            last_tool_used = tool_name
            last_tool_result = tool_result
            
            # Send tool result back to Gemini to get next response
            response = await chat.send_message_async(
                {
                    "parts": [
                        {
                            "function_response": {
                                "name": tool_name,
                                "response": tool_result
                            }
                        }
                    ]
                }
            )

        # Final reply
        reply_text = get_safe_text(response)
        if not reply_text:
            if last_tool_used:
                if last_tool_result.get("success"):
                    reply_text = f"I've successfully processed the {last_tool_used} action."
                else:
                    reply_text = f"I tried to use the {last_tool_used} tool, but it failed: {last_tool_result.get('error', 'Unknown error')}"
            else:
                reply_text = "I'm here to help!"

        return {
            "reply": reply_text,
            "tool_used": last_tool_used,
            "tool_result": last_tool_result,
        }

    except exceptions.ResourceExhausted as e:
        print(f"[AI Service Quota Error] {e}")
        return {
            "reply": "Token LIMIT EXCEED",
            "tool_used": None,
            "tool_result": None,
        }
    except Exception as e:
        error_msg = str(e)
        print(f"[AI Service Error] {error_msg}")
        
        # Fallback string check for Quota/Rate Limit issues
        if "429" in error_msg or "quota" in error_msg.lower():
            reply = "oken LIMIT EXCEED"
        else:
            reply = f"Sorry, I encountered an error: {error_msg}. Please check your GEMINI_API_KEY in the .env file."
            
        return {
            "reply": reply,
            "tool_used": None,
            "tool_result": None,
        }
