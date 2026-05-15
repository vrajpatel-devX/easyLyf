from sqlalchemy import Column, Integer, String, func, DateTime
from db import Base

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    name = Column(String, nullable=False)
    color = Column(String, nullable=False, default="#3b82f6")
    module = Column(String, default="general")  # 'notes', 'tasks', 'events', etc.
    created_at = Column(DateTime, server_default=func.now())
