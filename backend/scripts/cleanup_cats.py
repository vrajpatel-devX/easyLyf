from db import SessionLocal
from models import Category
from sqlalchemy import func

def cleanup_duplicates():
    db = SessionLocal()
    
    # Get all categories
    categories = db.query(Category).all()
    
    seen = set()
    to_delete = []
    
    for cat in categories:
        # Create a unique key based on user, name and module
        key = (cat.user_id, cat.name.lower(), cat.module)
        if key in seen:
            to_delete.append(cat.id)
        else:
            seen.add(key)
            
    if to_delete:
        print(f"Deleting {len(to_delete)} duplicate categories...")
        db.query(Category).filter(Category.id.in_(to_delete)).delete(synchronize_session=False)
        db.commit()
        print("Cleanup complete.")
    else:
        print("No duplicates found.")
        
    db.close()

if __name__ == "__main__":
    cleanup_duplicates()
