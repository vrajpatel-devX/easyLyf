from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class GoalBase(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[str] = "Personal"
    progress: Optional[int] = 0
    due_date: Optional[str] = None
    priority: Optional[str] = "Medium"
    color: Optional[str] = "#3b82f6"
    milestones: Optional[List[Dict[str, Any]]] = []
    milestone_groups: Optional[List[Dict[str, Any]]] = []
    notes: Optional[str] = None

class GoalCreate(GoalBase):
    pass

class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    progress: Optional[int] = None
    due_date: Optional[str] = None
    priority: Optional[str] = None
    color: Optional[str] = None
    milestones: Optional[List[Dict[str, Any]]] = None
    milestone_groups: Optional[List[Dict[str, Any]]] = None
    notes: Optional[str] = None

class GoalResponse(GoalBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
