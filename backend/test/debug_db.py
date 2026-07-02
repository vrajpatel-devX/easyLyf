from db import SessionLocal
from models import Goal
import json

db = SessionLocal()
goals = db.query(Goal).all()
for goal in goals:
    print(f"Goal ID: {goal.id}")
    print(f"Progress type: {type(goal.progress)}, value: {goal.progress}")
    try:
        m = json.loads(goal.milestones) if goal.milestones else []
        print(f"Milestones parsed OK: {len(m)}")
    except Exception as e:
        print(f"Milestones parse error: {e}")
    try:
        mg = json.loads(goal.milestone_groups) if goal.milestone_groups else []
        print(f"Milestone groups parsed OK: {len(mg)}")
    except Exception as e:
        print(f"Milestone groups parse error: {e}")
db.close()
