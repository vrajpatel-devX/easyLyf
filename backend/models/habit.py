from sqlalchemy import Column, Integer, String, DateTime, Boolean, func
from db import Base

class Habit(Base):
    __tablename__ = "habits"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    frequency = Column(String, default="daily") # daily, weekly, specific_days
    frequency_config = Column(String, default="[]") # JSON string for specific days etc
    color = Column(String, default="#3b82f6")
    icon = Column(String, default="🎯")
    completed_dates = Column(String, default="[]") # JSON list of "YYYY-MM-DD"
    skip_days = Column(String, default="[]") # JSON list of integers 0-6
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
