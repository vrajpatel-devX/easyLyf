from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ReminderCreate(BaseModel):
    title: str
    description: Optional[str] = None
    reminder_time: datetime
    is_recurring: Optional[bool] = False
    recurrence_rule: Optional[str] = None

class ReminderUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    reminder_time: Optional[datetime] = None
    status: Optional[str] = None
    snooze_until: Optional[datetime] = None

class ReminderResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    reminder_time: datetime
    status: str
    is_recurring: bool
    recurrence_rule: Optional[str]
    snooze_until: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True
