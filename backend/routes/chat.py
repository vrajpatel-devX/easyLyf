import json
import asyncio
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from db import get_db
from models import Conversation
from schemas import ChatRequest
from services.ai_service import get_ai_response

router = APIRouter(prefix="/api/chat", tags=["Chat"])


@router.post("/")
async def chat(request: ChatRequest, db: Session = Depends(get_db)):
    """
    Main chat endpoint. Receives user message, processes via OpenAI (with tool calling),
    and streams the response back using Server-Sent Events (SSE).
    """
    user_message = request.message

    # 1. Save user message to conversation history
    db_user_msg = Conversation(user_id=1, role="user", message=user_message)
    db.add(db_user_msg)
    db.commit()

    # 2. Load last 10 conversation turns for context (L0 Working Memory)
    # We filter out any past messages that contain the invalid "<function" format
    recent_messages = (
        db.query(Conversation)
        .filter(Conversation.user_id == 1, ~Conversation.message.contains("<function"))
        .order_by(Conversation.created_at.desc())
        .limit(10)
        .all()
    )
    # Reverse so oldest is first
    recent_messages = list(reversed(recent_messages))

    # Convert to OpenAI message format
    history = [{"role": msg.role, "content": msg.message} for msg in recent_messages]

    # 3. Get AI response (with tool calling support)
    ai_result = await get_ai_response(history, db, model_name=request.model)

    # 4. Save assistant response to conversation history (only if no error)
    if "Sorry, I encountered an error" not in ai_result["reply"]:
        db_ai_msg = Conversation(user_id=1, role="assistant", message=ai_result["reply"])
        db.add(db_ai_msg)
        db.commit()

    # 5. Stream the response using SSE
    async def event_stream():
        # Send tool info first if a tool was used
        if ai_result.get("tool_used"):
            yield f"data: {json.dumps({'type': 'tool', 'tool': ai_result['tool_used'], 'result': ai_result['tool_result']})}\n\n"

        # Stream the text reply word-by-word for a ChatGPT-like effect
        words = ai_result["reply"].split(" ")
        for i, word in enumerate(words):
            separator = "" if i == len(words) - 1 else " "
            yield f"data: {json.dumps({'type': 'text', 'content': word + separator})}\n\n"
            await asyncio.sleep(0.01)  # Faster streaming effect

        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.get("/history")
def get_chat_history(limit: int = 50, db: Session = Depends(get_db)):
    """Fetch recent chat history for the current user."""
    messages = (
        db.query(Conversation)
        .filter(Conversation.user_id == 1)
        .order_by(Conversation.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        {
            "id": msg.id,
            "role": msg.role,
            "message": msg.message,
            "created_at": msg.created_at.isoformat() if msg.created_at else None,
        }
        for msg in reversed(messages)
    ]

@router.delete("/history")
def clear_chat_history(db: Session = Depends(get_db)):
    """Clear all chat history for the current user."""
    db.query(Conversation).filter(Conversation.user_id == 1).delete()
    db.commit()
    return {"success": True, "message": "Chat history cleared"}
