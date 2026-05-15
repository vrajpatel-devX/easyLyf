from sqlalchemy import Column, Integer, String, ForeignKey
from db import Base

class FinanceCategory(Base):
    __tablename__ = "finance_categories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    name = Column(String, unique=True, nullable=False)
    icon = Column(String, nullable=True)

class PaymentMethod(Base):
    __tablename__ = "payment_methods"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    name = Column(String, unique=True, nullable=False)
    icon = Column(String, nullable=True)
