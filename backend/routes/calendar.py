from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
from datetime import datetime

from db import get_db
from models import Event, Category
from schemas import EventCreate, EventUpdate, EventResponse

router = APIRouter(prefix="/api/calendar", tags=["Calendar"])

@router.get("/events", response_model=List[EventResponse])
def get_events(start_date: datetime = None, end_date: datetime = None, db: Session = Depends(get_db)):
    query = db.query(Event).options(joinedload(Event.category)).filter(Event.user_id == 1)
    if start_date:
        query = query.filter(Event.start_time >= start_date)
    if end_date:
        query = query.filter(Event.end_time <= end_date)
    return query.order_by(Event.start_time.asc()).all()

@router.post("/events", response_model=EventResponse)
def create_event(event: EventCreate, db: Session = Depends(get_db)):
    db_event = Event(**event.model_dump(), user_id=1)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    # Re-fetch with joined category
    return db.query(Event).options(joinedload(Event.category)).filter(Event.id == db_event.id).first()

@router.put("/events/{event_id}", response_model=EventResponse)
def update_event(event_id: int, event_update: EventUpdate, db: Session = Depends(get_db)):
    db_event = db.query(Event).filter(Event.id == event_id, Event.user_id == 1).first()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    for key, value in event_update.model_dump(exclude_unset=True).items():
        setattr(db_event, key, value)
    
    db.commit()
    db.refresh(db_event)
    return db.query(Event).options(joinedload(Event.category)).filter(Event.id == event_id).first()

@router.delete("/events/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db)):
    db_event = db.query(Event).filter(Event.id == event_id, Event.user_id == 1).first()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    db.delete(db_event)
    db.commit()
    return {"message": "Event deleted"}

@router.delete("/events/all/clear")
def clear_all_events(db: Session = Depends(get_db)):
    db.query(Event).filter(Event.user_id == 1).delete(synchronize_session=False)
    db.commit()
    return {"message": "All events cleared"}
