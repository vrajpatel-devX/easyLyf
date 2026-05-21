from sqlalchemy import Column, Integer, String, DateTime, func, Text
from db import Base

class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    title = Column(String, index=True)
    description = Column(String, nullable=True)
    category = Column(String, default="Personal")
    progress = Column(Integer, default=0)
    due_date = Column(String, nullable=True)
    priority = Column(String, default="Medium")
    color = Column(String, default="#3b82f6")
    milestones = Column(Text, default="[]") # JSON list of dicts
    milestone_groups = Column(Text, default="[]") # JSON list of dicts
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
