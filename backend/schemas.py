from pydantic import BaseModel
from typing import Optional
from datetime import datetime


# ──────────────────────────── Task Schemas ────────────────────────────

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: Optional[str] = "medium"


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None


class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    priority: str
    created_at: datetime

    class Config:
        from_attributes = True


# ──────────────────────────── Chat Schemas ────────────────────────────

class ChatRequest(BaseModel):
    message: str
    model: Optional[str] = "gemini-2.5-flash-lite"  # New default lite model


class ChatResponse(BaseModel):
    reply: str
    tool_used: Optional[str] = None
    tool_result: Optional[dict] = None
