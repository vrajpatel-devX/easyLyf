import sqlite3
import datetime

def seed_categories():
    conn = sqlite3.connect('d:/vraj/projects/easyLyf/version_5/backend/easylyf.db')
    cursor = conn.cursor()
    
    # Categories to seed
    categories = [
        ("Personal", "#3b82f6"),
        ("Meeting", "#8b5cf6"),
        ("Health", "#10b981"),
        ("Work", "#f59e0b")
    ]
    
    now = datetime.datetime.now().isoformat()
    
    for name, color in categories:
        # Check if exists
        cursor.execute("SELECT id FROM categories WHERE name = ? AND module = 'calendar' AND user_id = 1", (name,))
        if not cursor.fetchone():
            cursor.execute(
                "INSERT INTO categories (name, color, module, user_id, created_at) VALUES (?, ?, 'calendar', 1, ?)",
                (name, color, now)
            )
            print(f"Seeded category: {name}")
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    seed_categories()
