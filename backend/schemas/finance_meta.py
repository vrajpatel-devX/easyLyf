from pydantic import BaseModel
from typing import Optional

class FinanceCategoryBase(BaseModel):
    name: str
    icon: Optional[str] = None

class FinanceCategoryCreate(FinanceCategoryBase):
    pass

class FinanceCategoryResponse(FinanceCategoryBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class PaymentMethodBase(BaseModel):
    name: str
    icon: Optional[str] = None

class PaymentMethodCreate(PaymentMethodBase):
    pass

class PaymentMethodResponse(PaymentMethodBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True
