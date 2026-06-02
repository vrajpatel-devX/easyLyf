from pydantic import BaseModel
from typing import Optional

class ChatRequest(BaseModel):
    message: str
    model: Optional[str] = "gemini-2.5-flash-lite"
    session_id: Optional[str] = None  # To trace MongoDB multi-session chats

class ChatResponse(BaseModel):
    reply: str
    tool_used: Optional[str] = None
    tool_result: Optional[dict] = None
