from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, func
from db import Base

class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)  # Default user for MVP
    title = Column(String, nullable=True)
    content = Column(Text, nullable=True)
    tags = Column(String, default="[]")  # Store as JSON string
    color = Column(String, default="#ffffff")
    pinned = Column(Boolean, default=False)
    type = Column(String, default="text")  # text | checklist
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
