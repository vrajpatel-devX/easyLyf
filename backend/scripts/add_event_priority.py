from db import engine
from sqlalchemy import text

def add_priority_column():
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE events ADD COLUMN priority VARCHAR DEFAULT 'Medium'"))
            conn.commit()
            print("Priority column added to events table.")
        except Exception as e:
            print(f"Error or column already exists: {e}")

if __name__ == "__main__":
    add_priority_column()
