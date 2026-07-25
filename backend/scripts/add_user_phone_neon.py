import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine, text, inspect

# Load .env to get DATABASE_URL
env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".env")
load_dotenv(env_path)

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("Error: DATABASE_URL not found in .env")
    sys.exit(1)

print("Connecting to database to add 'phone' column...")
engine = create_engine(DATABASE_URL)

try:
    inspector = inspect(engine)
    columns = [col["name"] for col in inspector.get_columns("users")]

    if "phone" not in columns:
        print("Column 'phone' not found. Adding it to 'users' table...")
        with engine.begin() as conn:
            # Nullable for now — existing users get NULL, backfilled via profile update.
            conn.execute(text("ALTER TABLE users ADD COLUMN phone VARCHAR(20)"))
        print("Column 'phone' added successfully.")
    else:
        print("Column 'phone' already exists.")

    with engine.begin() as conn:
        result = conn.execute(text("SELECT id, name FROM users WHERE phone IS NULL OR phone = ''"))
        for u_id, name in result.fetchall():
            print(f"WARNING: user '{name}' (ID: {u_id}) has no phone number. "
                  f"Update it via PUT /auth/me before relying on WhatsApp reminders.")

    print("Database migration completed successfully!")
except Exception as e:
    print(f"Migration error: {e}")
    sys.exit(1)
