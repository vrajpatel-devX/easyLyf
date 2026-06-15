from db import SessionLocal
from models import Category

def fix_categories():
    db = SessionLocal()
    
    # 1. Update any 'general' module categories to 'calendar'
    general_cats = db.query(Category).filter(Category.module == 'general').all()
    for cat in general_cats:
        cat.module = 'calendar'
    
    # 2. Add missing default calendar categories
    existing_calendar_names = [c.name.lower() for c in db.query(Category).filter(Category.module == 'calendar').all()]
    
    defaults = [
        {"name": "Work", "color": "#ef4444", "module": "calendar"},
        {"name": "Personal", "color": "#10b981", "module": "calendar"},
        {"name": "Urgent", "color": "#f59e0b", "module": "calendar"},
    ]
    
    for item in defaults:
        if item["name"].lower() not in existing_calendar_names:
            db.add(Category(name=item["name"], color=item["color"], module=item["module"], user_id=1))
            print(f"Added {item['name']} for calendar")

    db.commit()
    db.close()
    print("Fix complete.")

if __name__ == "__main__":
    fix_categories()
