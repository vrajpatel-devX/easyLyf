from services.auth_service import get_current_user
from models.user import User
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import json
from datetime import datetime, timedelta

from db import get_db
from models import Habit
from schemas.habit import HabitCreate, HabitUpdate, HabitResponse

router = APIRouter(prefix="/api/habits", tags=["Habits"])

@router.get("/", response_model=List[HabitResponse])
def get_habits(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch all habits."""
    db_habits = db.query(Habit).filter(Habit.user_id == current_user.id).order_by(Habit.created_at.desc()).all()
    
    result = []
    for habit in db_habits:
        habit_dict = habit.__dict__.copy()
        habit_dict['frequency_config'] = json.loads(habit.frequency_config) if habit.frequency_config else []
        habit_dict['completed_dates'] = json.loads(habit.completed_dates) if habit.completed_dates else []
        habit_dict['skip_days'] = json.loads(habit.skip_days) if habit.skip_days else []
        result.append(habit_dict)
        
    return result

@router.get("/{habit_id}", response_model=HabitResponse)
def get_habit(habit_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Fetch a single habit by ID."""
    db_habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
        
    habit_dict = db_habit.__dict__.copy()
    habit_dict['frequency_config'] = json.loads(db_habit.frequency_config) if db_habit.frequency_config else []
    habit_dict['completed_dates'] = json.loads(db_habit.completed_dates) if db_habit.completed_dates else []
    habit_dict['skip_days'] = json.loads(db_habit.skip_days) if db_habit.skip_days else []
    
    return habit_dict

@router.post("/", response_model=HabitResponse, status_code=201)
def create_habit(habit: HabitCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Create a new habit."""
    db_habit = Habit(
        user_id=current_user.id,
        name=habit.name,
        description=habit.description,
        frequency=habit.frequency,
        frequency_config=json.dumps(habit.frequency_config) if habit.frequency_config else "[]",
        color=habit.color,
        icon=habit.icon,
        is_active=habit.is_active,
        completed_dates="[]",
        skip_days=json.dumps(habit.skip_days) if habit.skip_days else "[]",
        current_streak=0,
        longest_streak=0
    )
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    
    habit_dict = db_habit.__dict__.copy()
    habit_dict['frequency_config'] = json.loads(db_habit.frequency_config)
    habit_dict['completed_dates'] = json.loads(db_habit.completed_dates)
    habit_dict['skip_days'] = json.loads(db_habit.skip_days)
    
    return habit_dict

@router.put("/{habit_id}", response_model=HabitResponse)
def update_habit(habit_id: int, habit: HabitUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Update an existing habit."""
    db_habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    if habit.name is not None:
        db_habit.name = habit.name
    if habit.description is not None:
        db_habit.description = habit.description
    if habit.frequency is not None:
        db_habit.frequency = habit.frequency
    if habit.frequency_config is not None:
        db_habit.frequency_config = json.dumps(habit.frequency_config)
    if habit.color is not None:
        db_habit.color = habit.color
    if habit.icon is not None:
        db_habit.icon = habit.icon
    if habit.completed_dates is not None:
        db_habit.completed_dates = json.dumps(habit.completed_dates)
    if habit.current_streak is not None:
        db_habit.current_streak = habit.current_streak
    if habit.longest_streak is not None:
        db_habit.longest_streak = habit.longest_streak
    if habit.is_active is not None:
        db_habit.is_active = habit.is_active
    if habit.skip_days is not None:
        db_habit.skip_days = json.dumps(habit.skip_days)
        
    db.commit()
    db.refresh(db_habit)
    
    habit_dict = db_habit.__dict__.copy()
    habit_dict['frequency_config'] = json.loads(db_habit.frequency_config) if db_habit.frequency_config else []
    habit_dict['completed_dates'] = json.loads(db_habit.completed_dates) if db_habit.completed_dates else []
    habit_dict['skip_days'] = json.loads(db_habit.skip_days) if db_habit.skip_days else []
    
    return habit_dict

@router.delete("/{habit_id}", status_code=204)
def delete_habit(habit_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Delete a habit."""
    db_habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
    db.delete(db_habit)
    db.commit()

@router.post("/{habit_id}/toggle-date", response_model=HabitResponse)
def toggle_habit_date(habit_id: int, date: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    """Toggle a completed date for a habit."""
    # Prevent toggling future dates (with timezone tolerance)
    try:
        parsed_date = datetime.strptime(date, "%Y-%m-%d").date()
        if parsed_date > (datetime.now() + timedelta(days=1)).date():
            raise HTTPException(status_code=400, detail="Cannot mark habits complete for future dates.")
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format. Use YYYY-MM-DD.")

    db_habit = db.query(Habit).filter(Habit.id == habit_id, Habit.user_id == current_user.id).first()
    if not db_habit:
        raise HTTPException(status_code=404, detail="Habit not found")
        
    completed_dates = json.loads(db_habit.completed_dates) if db_habit.completed_dates else []
    
    if date in completed_dates:
        completed_dates.remove(date)
    else:
        completed_dates.append(date)
        
    completed_dates.sort()
    db_habit.completed_dates = json.dumps(completed_dates)
    
    # Calculate current streak: consecutive days backwards from today
    today = datetime.now().date()
    current_streak = 0
    check_date = today
    
    # Build a set for O(1) lookup
    completed_set = set(completed_dates)
    
    skip_days = json.loads(db_habit.skip_days) if db_habit.skip_days else []

    # If today is not completed, start checking from yesterday
    # Wait, if today is a skip day, we still want to not reset streak.
    # But if today is not completed, we move check_date to yesterday.
    if today.strftime("%Y-%m-%d") not in completed_set:
        if today.weekday() not in skip_days:
            # If today is not completed and not a skip day, it's a break if we were supposed to do it today.
            # But normally we just start checking from yesterday.
            check_date = today - timedelta(days=1)
        else:
            check_date = today - timedelta(days=1)
    
    while True:
        date_str = check_date.strftime("%Y-%m-%d")
        if date_str in completed_set:
            current_streak += 1
            check_date -= timedelta(days=1)
        elif check_date.weekday() in skip_days:
            check_date -= timedelta(days=1)
        else:
            break
    
    db_habit.current_streak = current_streak
    
    # Calculate longest streak
    longest = 0
    if completed_dates:
        streak = 1
        for i in range(1, len(completed_dates)):
            prev = datetime.strptime(completed_dates[i-1], "%Y-%m-%d").date()
            curr = datetime.strptime(completed_dates[i], "%Y-%m-%d").date()
            if (curr - prev).days == 1:
                streak += 1
            else:
                longest = max(longest, streak)
                streak = 1
        longest = max(longest, streak)
    
    db_habit.longest_streak = longest
    
    db.commit()
    db.refresh(db_habit)
    
    habit_dict = db_habit.__dict__.copy()
    habit_dict['frequency_config'] = json.loads(db_habit.frequency_config) if db_habit.frequency_config else []
    habit_dict['completed_dates'] = completed_dates
    habit_dict['skip_days'] = json.loads(db_habit.skip_days) if db_habit.skip_days else []
    
    return habit_dict
