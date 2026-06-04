from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class CategoryInfo(BaseModel):
    id: int
    name: str
    color: str

    class Config:
        from_attributes = True

class EventCreate(BaseModel):
    title: str
    date_time: datetime
    priority: Optional[str] = "Medium"
    category_id: Optional[int] = None

class EventUpdate(BaseModel):
    title: Optional[str] = None
    date_time: Optional[datetime] = None
    priority: Optional[str] = None
    category_id: Optional[int] = None

class EventResponse(BaseModel):
    id: int
    title: str
    date_time: datetime
    priority: str
    category_id: Optional[int]
    category: Optional[CategoryInfo] = None
    provider: str
    created_at: datetime

    class Config:
        from_attributes = True
