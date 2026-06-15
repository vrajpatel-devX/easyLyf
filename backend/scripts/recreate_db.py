"""
Quick helper script to re-create the events table with the new schema.
Run this once after changing the Event model.
"""
import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(__file__), "easylyf.db")

def recreate_events_table():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Drop old events table
    cursor.execute("DROP TABLE IF EXISTS events")
    print("Dropped old 'events' table.")
    
    # Create new events table with simplified schema
    cursor.execute("""
        CREATE TABLE events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            title VARCHAR NOT NULL,
            date_time DATETIME NOT NULL,
            priority VARCHAR DEFAULT 'Medium',
            category_id INTEGER REFERENCES categories(id),
            external_id VARCHAR,
            provider VARCHAR DEFAULT 'internal',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("Created new 'events' table with simplified schema.")
    
    conn.commit()
    conn.close()
    print("Done! Database updated successfully.")

if __name__ == "__main__":
    recreate_events_table()
