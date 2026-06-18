from services.auth_service import get_current_user
from models.user import User
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from db import get_db
from models import Reminder
from schemas import ReminderCreate, ReminderUpdate, ReminderResponse

router = APIRouter(prefix="/api/reminders", tags=["Reminders"])


@router.get("/", response_model=List[ReminderResponse])
def get_reminders(status: str = None, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch all reminders, optionally filtered by status."""
    query = db.query(Reminder).filter(Reminder.user_id == current_user.id)  # MVP: default user
    if status:
        query = query.filter(Reminder.status == status)
    return query.order_by(Reminder.reminder_time.asc()).all()


@router.post("/", response_model=ReminderResponse, status_code=201)
def create_reminder(reminder: ReminderCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new reminder."""
    db_reminder = Reminder(
        title=reminder.title,
        description=reminder.description,
        reminder_time=reminder.reminder_time,
        is_recurring=1 if reminder.is_recurring else 0,
        recurrence_rule=reminder.recurrence_rule,
        user_id=current_user.id,  # MVP: default user
    )
    db.add(db_reminder)
    db.commit()
    db.refresh(db_reminder)
    return db_reminder


@router.put("/{reminder_id}", response_model=ReminderResponse)
def update_reminder(reminder_id: int, reminder: ReminderUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Update an existing reminder's fields."""
    db_reminder = db.query(Reminder).filter(Reminder.id == reminder_id, Reminder.user_id == current_user.id).first()
    if not db_reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")

    if reminder.title is not None:
        db_reminder.title = reminder.title
    if reminder.description is not None:
        db_reminder.description = reminder.description
    if reminder.reminder_time is not None:
        db_reminder.reminder_time = reminder.reminder_time
    if reminder.status is not None:
        db_reminder.status = reminder.status
    if reminder.snooze_until is not None:
        db_reminder.snooze_until = reminder.snooze_until

    db.commit()
    db.refresh(db_reminder)
    return db_reminder


@router.delete("/{reminder_id}", status_code=204)
def delete_reminder(reminder_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Delete a reminder."""
    db_reminder = db.query(Reminder).filter(Reminder.id == reminder_id, Reminder.user_id == current_user.id).first()
    if not db_reminder:
        raise HTTPException(status_code=404, detail="Reminder not found")
    db.delete(db_reminder)
    db.commit()


@router.delete("/", status_code=204)
def delete_all_reminders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Delete all reminders."""
    db.query(Reminder).filter(Reminder.user_id == current_user.id).delete(synchronize_session=False)
    db.commit()


@router.get("/upcoming", response_model=List[ReminderResponse])
def get_upcoming_reminders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch reminders scheduled for the future."""
    return db.query(Reminder).filter(
        Reminder.user_id == current_user.id,
        Reminder.reminder_time >= datetime.now(),
        Reminder.status == "pending"
    ).order_by(Reminder.reminder_time.asc()).all()
