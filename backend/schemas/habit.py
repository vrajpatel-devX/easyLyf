from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class HabitBase(BaseModel):
    name: str
    description: Optional[str] = None
    frequency: Optional[str] = "daily"
    frequency_config: Optional[List[str]] = []
    color: Optional[str] = "#3b82f6"
    icon: Optional[str] = "🎯"
    is_active: Optional[bool] = True
    skip_days: Optional[List[int]] = []

class HabitCreate(HabitBase):
    pass

class HabitUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    frequency: Optional[str] = None
    frequency_config: Optional[List[str]] = None
    color: Optional[str] = None
    icon: Optional[str] = None
    completed_dates: Optional[List[str]] = None
    current_streak: Optional[int] = None
    longest_streak: Optional[int] = None
    is_active: Optional[bool] = None

class HabitResponse(HabitBase):
    id: int
    user_id: int
    completed_dates: List[str]
    current_streak: int
    longest_streak: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
