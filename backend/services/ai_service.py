import os
import json
import google.generativeai as genai
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from google.api_core import exceptions

from models import Task

load_dotenv()

# Configure Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# ──────────────────────── System Prompt ────────────────────────

SYSTEM_PROMPT = """You are easyLyf AI — a professional Personal AI Operating System.

STRICT FORMATTING RULES (FAILURE TO FOLLOW WILL CAUSE SYSTEM ERROR):
1. NEVER USE EMOJIS. No smileys, no icons, no symbols. (0% emoji tolerance)
2. ALWAYS USE BULLET POINTS (-) for lists, features, or options.
3. Keep the tone professional, clean, and concise.
4. If a user asks for a feature you don't have (like folders), strictly use bullet points to show what you CAN do.

SERVICE KNOWLEDGE:
- Available Service: Tasks Service.
- Capabilities: Create tasks, List tasks, Complete tasks, Update tasks.

Current Capabilities List:
- Create new tasks
- View pending or completed tasks
- Mark tasks as done
- Update task priority, title, or description

FAILURE HANDLING:
- If a task is not found: "Sorry, I can't do that because the task was not found."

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

TOOLS = [create_task, get_tasks, complete_task, update_task]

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

# Map tool names to executor functions
TOOL_EXECUTORS = {
    "create_task": execute_create_task,
    "get_tasks": execute_get_tasks,
    "complete_task": execute_complete_task,
    "update_task": execute_update_task,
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

async def get_ai_response(history: list[dict], db: Session, model_name: str = "gemini-2.0-flash") -> dict:
    """
    Send conversation history to Gemini with tool definitions.
    """
    try:
        # Initialize Gemini Model
        model = genai.GenerativeModel(
            model_name=model_name,
            tools=TOOLS,
            system_instruction=SYSTEM_PROMPT
        )

        # Convert history to Gemini format
        gemini_history = []
        for msg in history:
            role = "user" if msg["role"] == "user" else "model"
            gemini_history.append({"role": role, "parts": [msg.get("content", "")]})

        if not history:
            return {"reply": "Hello! How can I help you today?", "tool_used": None, "tool_result": None}

        last_message = history[-1]["content"]
        # History for start_chat should be everything EXCEPT the last user message
        chat_history = []
        for msg in history[:-1]:
            role = "user" if msg["role"] == "user" else "model"
            chat_history.append({"role": role, "parts": [msg.get("content", "")]})
        
        chat = model.start_chat(history=chat_history)
        
        # Send message and handle tool calls
        response = chat.send_message(last_message)
        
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
                response = chat.send_message(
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
