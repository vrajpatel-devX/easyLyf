import json
from db import SessionLocal
from models import Goal

db = SessionLocal()
goals = db.query(Goal).all()
c = 0
for g in goals:
    if g.milestones:
        ms = json.loads(g.milestones)
        changed = False
        for m in ms:
            if "title" in m:
                m["text"] = m.pop("title")
                changed = True
        if changed:
            g.milestones = json.dumps(ms)
            c += 1
db.commit()
print(f"Fixed {c} goals in DB")
