from services.auth_service import get_current_user
from models.user import User
from logger import get_logger
logger = get_logger(__name__)

import json
import asyncio
import os
import requests
from fastapi import APIRouter, Depends, Query, File, UploadFile, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel


from db import get_db
from models import Conversation
from schemas import ChatRequest
from services.ai_service import get_ai_response
from services.memory_service import (
    add_memory,
    search_memory,
)
from services.mongo_service import (
    create_chat_session,
    save_message_to_mongo,
    get_recent_chat_sessions,
    get_session_messages,
    search_chat_messages,
    update_chat_session_title,
    delete_chat_session,
    MongoUnavailableError,
)

router = APIRouter(prefix="/api/chat", tags=["Chat"])




# ──────────────────────── Multi-Session MongoDB Chat ────────────────────────

@router.post("/")
async def chat(request: ChatRequest, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """
    Main chat endpoint. Receives user message, processes via Gemini,
    stores everything in MongoDB (multi-session context) and Mem0 (long-term facts),
    and streams response back.
    """
    user_message = request.message
    session_id = request.session_id

    # 1. If no session is active or passed, create a new one in MongoDB
    try:
        if not session_id:
            # Generate initial title from first few words
            title = user_message[:30] + "..." if len(user_message) > 30 else user_message
            session_id = create_chat_session(title=title, user_id=current_user.uuid)

        # 2. Save user message to MongoDB Session (returned id may differ if the
        # incoming session_id was stale/invalid — always trust the returned value)
        session_id = save_message_to_mongo(session_id, role="user", message=user_message, user_id=current_user.uuid)
    except MongoUnavailableError as e:
        logger.error(f"[Chat] Mongo unavailable, cannot start/save session: {e}")
        raise HTTPException(status_code=503, detail="Chat storage is temporarily unavailable. Please try again in a moment.")

    # 3. Load last 10 messages from this specific MongoDB Session for Gemini context
    # (session_id is guaranteed valid here — step 2 recreates it if it was stale)
    recent_msgs = get_session_messages(session_id, user_id=current_user.uuid) or []
    # Get last 10 turns
    recent_msgs = recent_msgs[-10:]
    history = [{"role": msg["role"], "content": msg["content"]} for msg in recent_msgs]

    # 4. Fetch relevant long-term memories from Mem0 + MongoDB continuous memory
    mem_user_id = current_user.uuid
    relevant_memories = search_memory(user_message, user_id=mem_user_id, limit=5)
    
    # Load continuous MongoDB memory
    from services.mongo_service import get_user_memory
    continuous_memory = get_user_memory(current_user.uuid)

    # Combine both memory sources
    memory_texts = []
    
    # Add continuous memory first (it's more curated)
    if continuous_memory and continuous_memory.strip():
        memory_texts.append("📝 Your continuous memory:")
        for line in continuous_memory.strip().split("\n"):
            if line.strip():
                memory_texts.append(f"  - {line.strip()}")
    
    # Add Mem0 memories
    if relevant_memories:
        if memory_texts:
            memory_texts.append("\n💾 Related memory facts:")
        for mem in relevant_memories:
            text = mem.get("memory") or mem.get("text") or str(mem)
            memory_texts.append(f"  - {text}")

    # Inject combined memories into context
    if memory_texts:
        memory_context = (
            "[LONG-TERM MEMORY — Things you remember about this user]\n"
            + "\n".join(memory_texts)
            + "\n[END MEMORY]\n\n"
            "Use this context naturally. Don't explicitly say 'from my memory' — "
            "just use the information when relevant."
        )
        history.insert(0, {"role": "user", "content": memory_context})
        history.insert(1, {"role": "assistant", "content": "Understood, I'll keep this context in mind."})

    # 5. Get AI response (Gemini with tool-calling)
    ai_result = await get_ai_response(history, db, model_name=request.model, user_id=current_user.id)
    ai_reply = ai_result["reply"]

    # 6. Save assistant reply to MongoDB
    storage_warning = None
    if "Sorry, I encountered an error" not in ai_reply:
        try:
            session_id = save_message_to_mongo(session_id, role="assistant", message=ai_reply, user_id=current_user.uuid)
        except MongoUnavailableError as e:
            logger.error(f"[Chat] Mongo unavailable, could not save assistant reply: {e}")
            storage_warning = "This reply couldn't be saved to chat history — it may not appear after reloading."

    # 7. Add turn to Mem0 asynchronously (and update continuous MongoDB memory)
    try:
        import google.generativeai as genai
        import os
        from dotenv import load_dotenv
        from services.mongo_service import get_user_memory, update_user_memory
        load_dotenv()
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        
        model = genai.GenerativeModel(model_name="gemini-3.5-flash")
        check_prompt = f"Does the user's message contain important, long-term personal facts, preferences, or meaningful context that an AI assistant should remember for future conversations? User message: '{user_message}'. Return exactly 'true' or 'false'."
        check_response = await model.generate_content_async(check_prompt)
        check_text = check_response.text.strip().lower()
        if "true" in check_text:
            # 7a. Legacy Mem0 storage (untouched)
            conversation_turn = [
                {"role": "user", "content": user_message},
                {"role": "assistant", "content": ai_reply},
            ]
            add_memory(conversation_turn, user_id=mem_user_id)
            logger.info(f"[Chat] Stored important memory in Mem0 for {mem_user_id}")
            
            # 7b. Continuous MongoDB memory
            old_memory = get_user_memory(current_user.uuid)
            merge_prompt = f"""You are a memory manager. Here is the user's existing memory summary:
{old_memory}

The user just had this new conversation exchange:
User: {user_message}
Assistant: {ai_reply}

Extract only the new important facts from this exchange and merge them into the old memory to create a cohesive, updated summary string. Do not include fluff or conversational elements. Keep it organized. If old memory is empty, just summarize the new facts. Return the final string only."""
            merge_response = await model.generate_content_async(merge_prompt)
            updated_memory = merge_response.text.strip()
            
            update_user_memory(current_user.uuid, updated_memory)
            logger.info(f"[Chat] Updated continuous MongoDB memory for user {current_user.uuid}")
            
        else:
            logger.info(f"[Chat] Message not important enough for memory storage.")
    except Exception as e:
        logger.info(f"[Chat] Memory extraction non-critical error: {e}")

    # 8. Stream using SSE (injecting session_id so frontend can lock onto it)
    async def event_stream():
        # Yield the active/new session_id first so frontend is aware of it
        yield f"data: {json.dumps({'type': 'session', 'session_id': session_id})}\n\n"

        if relevant_memories:
            yield f"data: {json.dumps({'type': 'memory', 'count': len(relevant_memories)})}\n\n"

        if ai_result.get("tool_used"):
            yield f"data: {json.dumps({'type': 'tool', 'tool': ai_result['tool_used'], 'result': ai_result['tool_result']})}\n\n"

        if storage_warning:
            yield f"data: {json.dumps({'type': 'warning', 'message': storage_warning})}\n\n"

        # Stream text words
        words = ai_reply.split(" ")
        for i, word in enumerate(words):
            separator = "" if i == len(words) - 1 else " "
            yield f"data: {json.dumps({'type': 'text', 'content': word + separator})}\n\n"
            await asyncio.sleep(0.01)

        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


# ──────────────────────── Chat Sessions & History ────────────────────────

@router.get("/sessions")
def get_sessions(current_user: User = Depends(get_current_user)):
    """Fetches all recent chat session headers for the sidebar list."""
    try:
        sessions = get_recent_chat_sessions(user_id=current_user.uuid)
    except MongoUnavailableError as e:
        logger.error(f"[Chat] Mongo unavailable, cannot fetch sessions: {e}")
        raise HTTPException(status_code=503, detail="Chat storage is temporarily unavailable. Please try again in a moment.")
    return {"success": True, "sessions": sessions}


@router.post("/sessions")
def create_session(title: str = Query("New Chat"), current_user: User = Depends(get_current_user)):
    """Manually creates a new chat session."""
    session_id = create_chat_session(title=title, user_id=current_user.uuid)
    return {"success": True, "session_id": session_id}


@router.get("/session/{session_id}")
def get_session_history(session_id: str, current_user: User = Depends(get_current_user)):
    """Loads all historic messages of a specific conversation session."""
    try:
        messages = get_session_messages(session_id, user_id=current_user.uuid)
    except MongoUnavailableError as e:
        logger.error(f"[Chat] Mongo unavailable, cannot load session {session_id}: {e}")
        raise HTTPException(status_code=503, detail="Chat storage is temporarily unavailable. Please try again in a moment.")

    if messages is None:
        # Stale/foreign session id — tell the client so it can drop it instead of
        # silently rendering an empty thread it can never write to.
        raise HTTPException(status_code=404, detail="Chat session not found.")

    formatted = []
    for msg in messages:
        formatted.append({
            "id": msg.get("id"),
            "role": msg.get("role"),
            "message": msg.get("content"),
            "created_at": msg.get("timestamp")
        })
    return formatted


@router.put("/session/{session_id}")
def rename_session(session_id: str, title: str = Query(..., description="The new title for the session"), current_user: User = Depends(get_current_user)):
    """Renames an existing chat session."""
    success = update_chat_session_title(session_id, new_title=title, user_id=current_user.uuid)
    return {"success": success, "message": "Session renamed successfully" if success else "Failed to rename session"}


@router.delete("/session/{session_id}")
def delete_session(session_id: str, current_user: User = Depends(get_current_user)):
    """Deletes a specific chat session."""
    success = delete_chat_session(session_id, user_id=current_user.uuid)
    return {"success": success, "message": "Session deleted successfully" if success else "Failed to delete session"}


@router.get("/search")
def search_chats(q: str = Query(..., description="Query string to search in message text"), current_user: User = Depends(get_current_user)):
    """Searches matching words/topics inside all chat histories."""
    results = search_chat_messages(q, user_id=current_user.uuid)
    return {"success": True, "results": results}


class TTSRequest(BaseModel):
    text: str
    language_code: str = "en-IN"
    speaker: str = "ritu"


@router.post("/speech-to-text")
async def speech_to_text(file: UploadFile = File(...)):
    """Transcribes user speech upload using Sarvam AI Saaras v3 API."""
    sarvam_api_key = os.getenv("SARVAM_API_KEY")
    if not sarvam_api_key:
        logger.error("Sarvam API key not found in environment")
        raise HTTPException(status_code=500, detail="Sarvam API key is not configured.")

    url = "https://api.sarvam.ai/speech-to-text"
    headers = {
        "api-subscription-key": sarvam_api_key
    }

    try:
        contents = await file.read()
        files = {
            "file": (file.filename or "audio.webm", contents, file.content_type or "audio/webm")
        }
        data = {
            "model": "saaras:v3"
        }
        
        response = requests.post(url, headers=headers, files=files, data=data)
        if response.status_code != 200:
            logger.error(f"Sarvam STT response error: {response.status_code} - {response.text}")
            raise HTTPException(status_code=response.status_code, detail=f"Sarvam AI STT error: {response.text}")
        
        result = response.json()
        return {"transcript": result.get("transcript", "")}
    except Exception as e:
        logger.error(f"Error during speech-to-text processing: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/text-to-speech")
async def text_to_speech(request: TTSRequest):
    """Converts assistant text reply to speech audio using Sarvam AI Bulbul v3 API."""
    sarvam_api_key = os.getenv("SARVAM_API_KEY")
    if not sarvam_api_key:
        logger.error("Sarvam API key not found in environment")
        raise HTTPException(status_code=500, detail="Sarvam API key is not configured.")

    url = "https://api.sarvam.ai/text-to-speech"
    headers = {
        "api-subscription-key": sarvam_api_key,
        "Content-Type": "application/json"
    }

    # Clean the text somewhat (e.g. remove markdown) so it sounds more natural
    clean_text = request.text.replace("*", "").replace("#", "").replace("`", "").strip()

    data = {
        "text": clean_text,
        "target_language_code": request.language_code,
        "speaker": request.speaker,
        "model": "bulbul:v3"
    }

    try:
        response = requests.post(url, headers=headers, json=data)
        if response.status_code != 200:
            logger.error(f"Sarvam TTS response error: {response.status_code} - {response.text}")
            raise HTTPException(status_code=response.status_code, detail=f"Sarvam AI TTS error: {response.text}")
        
        result = response.json()
        return result
    except Exception as e:
        logger.error(f"Error during text-to-speech processing: {e}")
        raise HTTPException(status_code=500, detail=str(e))


