import sqlite3
import os

db_path = "easylyf.db"

def patch_db():
    if not os.path.exists(db_path):
        print(f"Database {db_path} not found.")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    # Check if category_id exists in events table
    cursor.execute("PRAGMA table_info(events)")
    columns = [row[1] for row in cursor.fetchall()]
    
    if "category_id" not in columns:
        print("Adding category_id column to events table...")
        try:
            cursor.execute("ALTER TABLE events ADD COLUMN category_id INTEGER REFERENCES categories(id)")
            conn.commit()
            print("Successfully added category_id column.")
        except Exception as e:
            print(f"Error adding column: {e}")
    else:
        print("category_id column already exists.")

    conn.close()

if __name__ == "__main__":
    patch_db()
