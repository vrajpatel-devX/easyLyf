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
    description: Optional[str] = None
    location: Optional[str] = None
    start_time: datetime
    end_time: datetime
    is_all_day: Optional[bool] = False
    priority: Optional[str] = "Medium"
    category_id: Optional[int] = None

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    is_all_day: Optional[bool] = None
    priority: Optional[str] = None
    category_id: Optional[int] = None

class EventResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    location: Optional[str]
    start_time: datetime
    end_time: datetime
    is_all_day: bool
    priority: str
    category_id: Optional[int]
    category: Optional[CategoryInfo] = None
    provider: str
    created_at: datetime

    class Config:
        from_attributes = True
