import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from google.api_core import exceptions
from datetime import datetime

from models import Task, Reminder, Event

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
- You can manage Tasks, Reminders, and Calendar events.
- Capabilities: Create, List, Update, Complete, and Delete (for events).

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

def create_calendar_event(title: str, start_time: str, end_time: str, location: str = None, description: str = None):
    """
    Schedule a new event on the user's calendar.
    
    Args:
        title: Title of the event
        start_time: ISO 8601 start time (e.g., 2026-05-01T10:00:00)
        end_time: ISO 8601 end time
        location: Optional location
        description: Optional details
    """
    pass

def get_calendar_events(start_date: str = None, end_date: str = None):
    """
    Fetch events from the user's calendar.
    
    Args:
        start_date: ISO 8601 start date filter
        end_date: ISO 8601 end date filter
    """
    pass

def update_calendar_event(event_id: int, title: str = None, start_time: str = None, end_time: str = None, location: str = None, description: str = None):
    """
    Update an existing calendar event.
    
    Args:
        event_id: The ID of the event to update
        title: New title
        start_time: New ISO 8601 start time
        end_time: New ISO 8601 end time
        location: New location
        description: New description
    """
    pass

def delete_calendar_event(event_id: int):
    """
    Delete a calendar event.
    
    Args:
        event_id: The ID of the event to delete
    """
    pass

TOOLS = [create_task, get_tasks, complete_task, update_task, create_reminder, get_reminders, get_current_time, create_calendar_event, get_calendar_events, update_calendar_event, delete_calendar_event]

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
        event = Event(
            title=args["title"],
            description=args.get("description"),
            location=args.get("location"),
            start_time=datetime.fromisoformat(args["start_time"].replace("Z", "+00:00")),
            end_time=datetime.fromisoformat(args["end_time"].replace("Z", "+00:00")),
            user_id=1
        )
        db.add(event)
        db.commit()
        db.refresh(event)
        return {
            "success": True,
            "event": {
                "id": event.id,
                "title": event.title,
                "start_time": event.start_time.isoformat(),
                "end_time": event.end_time.isoformat(),
            }
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def execute_get_calendar_events(args: dict, db: Session) -> dict:
    """Execute the get_calendar_events tool."""
    query = db.query(Event).filter(Event.user_id == 1)
    if args.get("start_date"):
        query = query.filter(Event.start_time >= datetime.fromisoformat(args["start_date"].replace("Z", "+00:00")))
    if args.get("end_date"):
        query = query.filter(Event.end_time <= datetime.fromisoformat(args["end_date"].replace("Z", "+00:00")))
    
    events = query.order_by(Event.start_time.asc()).all()
    return {
        "success": True,
        "events": [
            {
                "id": e.id,
                "title": e.title,
                "start_time": e.start_time.isoformat(),
                "end_time": e.end_time.isoformat(),
                "location": e.location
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
    if args.get("start_time"): event.start_time = datetime.fromisoformat(args["start_time"].replace("Z", "+00:00"))
    if args.get("end_time"): event.end_time = datetime.fromisoformat(args["end_time"].replace("Z", "+00:00"))
    if args.get("location"): event.location = args["location"]
    if args.get("description"): event.description = args["description"]
    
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
        
        # Send message and handle tool calls
        # We prepend the current time to the user's message so Gemini is ALWAYS aware of it.
        enhanced_last_message = f"(Current Context: {current_time_str})\n{last_message}"
        response = await chat.send_message_async(enhanced_last_message)
        
        # Check for tool calls
        if hasattr(response, 'candidates') and response.candidates:
            candidate = response.candidates[0]
            parts = candidate.content.parts
            
            if parts and parts[0].function_call:
                tool_call = parts[0].function_call
                tool_name = tool_call.name
                tool_args = dict(tool_call.args)
                
                print(f"[AI] Gemini Tool Call: {tool_name}({tool_args})")
                
                # Execute the tool
                executor = TOOL_EXECUTORS.get(tool_name)
                if not executor:
                    return {
                        "reply": "Sorry, I couldn't process that action because the tool was not found.",
                        "tool_used": tool_name,
                        "tool_result": {"error": "Unknown tool"},
                    }
                
                tool_result = executor(tool_args, db)
                
                # Send tool result back to Gemini to get final response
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
                
                # Final reply after tool execution
                reply_text = get_safe_text(response)
                return {
                    "reply": reply_text if reply_text else "Action completed successfully.",
                    "tool_used": tool_name,
                    "tool_result": tool_result,
                }
        
        # If no tool call, return the text reply
        reply_text = get_safe_text(response)
        return {
            "reply": reply_text if reply_text else "I'm here to help!",
            "tool_used": None,
            "tool_result": None,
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
