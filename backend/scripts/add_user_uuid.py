import sqlite3
import os
import uuid

# Define DB path (easylyf.db is at the root of backend)
db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "easylyf.db")
print(f"Connecting to database at {db_path}...")

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

# Check if 'uuid' column exists in 'users'
cursor.execute("PRAGMA table_info(users)")
columns = [col[1] for col in cursor.fetchall()]

if "uuid" not in columns:
    print("Column 'uuid' not found. Adding it...")
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN uuid TEXT")
        conn.commit()
        print("Column 'uuid' successfully added to 'users' table.")
    except Exception as e:
        print(f"Error adding 'uuid' column: {e}")
else:
    print("Column 'uuid' already exists.")

# Generate UUID for all existing users if they are NULL or empty
cursor.execute("SELECT id, name, uuid FROM users")
users = cursor.fetchall()
updated = 0
for user in users:
    u_id, name, u_uuid = user
    if not u_uuid:
        new_uuid = str(uuid.uuid4())
        cursor.execute("UPDATE users SET uuid = ? WHERE id = ?", (new_uuid, u_id))
        print(f"Generated UUID {new_uuid} for user {name} (ID: {u_id})")
        updated += 1

if updated > 0:
    conn.commit()
    print(f"Successfully updated {updated} users with UUIDs.")
else:
    print("No users needed UUID updates.")

conn.close()
print("Migration script completed successfully.")
