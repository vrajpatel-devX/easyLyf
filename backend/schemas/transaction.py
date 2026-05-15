from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TransactionCreate(BaseModel):
    title: str
    amount: float
    type: str  # income | expense | transfer
    category: Optional[str] = None
    payment_method: Optional[str] = None
    notes: Optional[str] = None
    transaction_date: Optional[datetime] = None

class TransactionUpdate(BaseModel):
    title: Optional[str] = None
    amount: Optional[float] = None
    type: Optional[str] = None
    category: Optional[str] = None
    payment_method: Optional[str] = None
    notes: Optional[str] = None
    transaction_date: Optional[datetime] = None

class TransactionResponse(BaseModel):
    id: int
    user_id: int
    title: str
    amount: float
    type: str
    category: Optional[str]
    payment_method: Optional[str]
    notes: Optional[str]
    transaction_date: datetime
    created_at: datetime

    class Config:
        from_attributes = True
