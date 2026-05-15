from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class CategoryCreate(BaseModel):
    name: str
    color: str = "#3b82f6"
    module: str = "general"

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None
    module: Optional[str] = None

class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    name: str
    color: str
    module: str
    created_at: datetime
