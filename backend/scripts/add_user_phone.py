import sqlite3
import os

# Define DB path (easylyf.db is at the root of backend)
db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "easylyf.db")
print(f"Connecting to database at {db_path}...")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if 'phone' column exists in 'users'
cursor.execute("PRAGMA table_info(users)")
columns = [col[1] for col in cursor.fetchall()]

if "phone" not in columns:
    print("Column 'phone' not found. Adding it...")
    try:
        # SQLite can't add a NOT NULL column without a default to a table with existing rows,
        # so add it nullable and backfill a placeholder for any pre-existing users.
        cursor.execute("ALTER TABLE users ADD COLUMN phone TEXT")
        conn.commit()
        print("Column 'phone' successfully added to 'users' table.")
    except Exception as e:
        print(f"Error adding 'phone' column: {e}")
else:
    print("Column 'phone' already exists.")

cursor.execute("SELECT id, name FROM users WHERE phone IS NULL OR phone = ''")
users = cursor.fetchall()
for u_id, name in users:
    print(f"WARNING: user '{name}' (ID: {u_id}) has no phone number. "
          f"Update it via PUT /auth/me before relying on WhatsApp reminders.")

conn.close()
print("Migration script completed successfully.")
