from sqlalchemy import Column, Integer, String, Text, DateTime, Float, func
from db import Base

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    title = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    type = Column(String, nullable=False)  # income | expense | transfer
    category = Column(String, nullable=True) # food | transport | health | bills | salary | other
    payment_method = Column(String, nullable=True) # cash | upi | card | bank_transfer
    notes = Column(Text, nullable=True)
    transaction_date = Column(DateTime, server_default=func.now())
    created_at = Column(DateTime, server_default=func.now())
