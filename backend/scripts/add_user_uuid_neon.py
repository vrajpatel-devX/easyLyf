import os
import sys
import uuid
from dotenv import load_dotenv
from sqlalchemy import create_engine, text, inspect

# Load .env to get DATABASE_URL
env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".env")
load_dotenv(env_path)

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    print("Error: DATABASE_URL not found in .env")
    sys.exit(1)

print(f"Connecting to database to add 'uuid' column...")
engine = create_engine(DATABASE_URL)

try:
    # Inspect tables to see if 'uuid' column exists
    inspector = inspect(engine)
    columns = [col["name"] for col in inspector.get_columns("users")]
    
    if "uuid" not in columns:
        print("Column 'uuid' not found. Adding it to 'users' table...")
        with engine.begin() as conn:
            if engine.dialect.name == "postgresql":
                conn.execute(text("ALTER TABLE users ADD COLUMN uuid VARCHAR(100) UNIQUE"))
            else:
                conn.execute(text("ALTER TABLE users ADD COLUMN uuid TEXT UNIQUE"))
        print("Column 'uuid' added successfully.")
    else:
        print("Column 'uuid' already exists.")

    # Update existing records where uuid is NULL
    with engine.begin() as conn:
        result = conn.execute(text("SELECT id, name FROM users WHERE uuid IS NULL"))
        users_without_uuid = result.fetchall()
        
        for user in users_without_uuid:
            u_id, name = user
            new_uuid = str(uuid.uuid4())
            conn.execute(
                text("UPDATE users SET uuid = :uuid WHERE id = :id"),
                {"uuid": new_uuid, "id": u_id}
            )
            print(f"Generated UUID {new_uuid} for user {name} (ID: {u_id})")
            
    print("Database migration completed successfully!")
except Exception as e:
    print(f"Migration error: {e}")
    sys.exit(1)
