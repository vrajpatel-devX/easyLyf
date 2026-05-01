from sqlalchemy import Column, Integer, String, Text, DateTime, func
from db import Base

class Reminder(Base):
    __tablename__ = "reminders"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, default=1)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    reminder_time = Column(DateTime, nullable=False)
    status = Column(String, default="pending")  # pending | sent | dismissed | snoozed
    is_recurring = Column(Integer, default=0)  # 0: No, 1: Yes
    recurrence_rule = Column(String, nullable=True)
    snooze_until = Column(DateTime, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
