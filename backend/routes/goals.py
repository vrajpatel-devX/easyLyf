from services.auth_service import get_current_user
from models.user import User
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import json
from datetime import datetime

from db import get_db
from models import Goal
from schemas.goal import GoalCreate, GoalUpdate, GoalResponse

router = APIRouter(prefix="/api/goals", tags=["Goals"])

@router.get("/", response_model=List[GoalResponse])
def get_goals(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_goals = db.query(Goal).filter(Goal.user_id == current_user.id).order_by(Goal.created_at.desc()).all()
    
    result = []
    for goal in db_goals:
        g_dict = goal.__dict__.copy()
        g_dict['milestones'] = json.loads(goal.milestones) if goal.milestones else []
        g_dict['milestone_groups'] = json.loads(goal.milestone_groups) if goal.milestone_groups else []
        result.append(g_dict)
        
    return result

@router.get("/{goal_id}", response_model=GoalResponse)
def get_goal(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
        
    g_dict = goal.__dict__.copy()
    g_dict['milestones'] = json.loads(goal.milestones) if goal.milestones else []
    g_dict['milestone_groups'] = json.loads(goal.milestone_groups) if goal.milestone_groups else []
    
    return g_dict

@router.post("/", response_model=GoalResponse, status_code=201)
def create_goal(goal: GoalCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_goal = Goal(
        user_id=current_user.id,
        title=goal.title,
        description=goal.description,
        category=goal.category,
        progress=goal.progress,
        due_date=goal.due_date,
        priority=goal.priority,
        color=goal.color,
        milestones=json.dumps(goal.milestones),
        milestone_groups=json.dumps(goal.milestone_groups),
        notes=goal.notes
    )
    db.add(db_goal)
    db.commit()
    db.refresh(db_goal)
    
    g_dict = db_goal.__dict__.copy()
    g_dict['milestones'] = json.loads(db_goal.milestones)
    g_dict['milestone_groups'] = json.loads(db_goal.milestone_groups)
    return g_dict

@router.put("/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: int, goal: GoalUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not db_goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    if goal.title is not None:
        db_goal.title = goal.title
    if goal.description is not None:
        db_goal.description = goal.description
    if goal.category is not None:
        db_goal.category = goal.category
    if goal.progress is not None:
        db_goal.progress = goal.progress
    if goal.due_date is not None:
        db_goal.due_date = goal.due_date
    if goal.priority is not None:
        db_goal.priority = goal.priority
    if goal.color is not None:
        db_goal.color = goal.color
    if goal.milestones is not None:
        db_goal.milestones = json.dumps(goal.milestones)
    if goal.milestone_groups is not None:
        db_goal.milestone_groups = json.dumps(goal.milestone_groups)
    if goal.notes is not None:
        db_goal.notes = goal.notes
        
    db.commit()
    db.refresh(db_goal)
    
    g_dict = db_goal.__dict__.copy()
    g_dict['milestones'] = json.loads(db_goal.milestones) if db_goal.milestones else []
    g_dict['milestone_groups'] = json.loads(db_goal.milestone_groups) if db_goal.milestone_groups else []
    return g_dict

@router.delete("/{goal_id}", status_code=204)
def delete_goal(goal_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db_goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not db_goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(db_goal)
    db.commit()
