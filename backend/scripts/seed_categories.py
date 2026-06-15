from db import SessionLocal
from models import Category
from sqlalchemy import text

def seed_calendar_categories():
    db = SessionLocal()
    # Check if we have any categories
    if not db.query(Category).first():
        print("Seeding default categories...")
        defaults = [
            {"name": "Casual", "color": "#3b82f6", "module": "calendar"},
            {"name": "Work", "color": "#ef4444", "module": "calendar"},
            {"name": "Personal", "color": "#10b981", "module": "calendar"},
            {"name": "Urgent", "color": "#f59e0b", "module": "calendar"},
        ]
        for item in defaults:
            cat = Category(name=item["name"], color=item["color"], module=item["module"], user_id=1)
            db.add(cat)
        db.commit()
        print("Seeding complete.")
    else:
        print("Categories already exist.")
    db.close()

if __name__ == "__main__":
    seed_calendar_categories()
