import os
import sys
from dotenv import load_dotenv
from sqlalchemy import create_engine, text

# Load .env from backend directory to get DATABASE_URL
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "backend")
env_path = os.path.join(backend_dir, ".env")

if os.path.exists(env_path):
    load_dotenv(env_path)
    print(f"Loaded environment variables from: {env_path}")
else:
    print(f"WARNING: backend/.env not found at {env_path}")

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    print("Error: DATABASE_URL is not defined in .env")
    sys.exit(1)

# List of tables to drop (you can add or remove table names from this array)
#
# NOTE: keep the per-user seed tables (categories / finance_categories /
# payment_methods) in here alongside "users". Dropping "users" restarts the id
# sequence, so the next registration reuses id=1 and auth.py seeds a *second*
# set of defaults against the leftover rows — that is what produced the
# duplicated "Casual / Work / Personal / Urgent" list in the calendar sidebar.
TABLES_TO_DROP = [
    "tasks",
    "habits",
    "goals",
    "reminders",
    "transactions",
    "events",
    "notes",
    "conversations",
    "categories",
    "finance_categories",
    "payment_methods",
    "users"
]

if not TABLES_TO_DROP:
    print("No tables specified in the TABLES_TO_DROP array. Edit the script to specify tables to drop.")
    sys.exit(0)

try:
    print(f"Connecting to database...")
    # For SQLite, we might need connect_args to allow multi-threaded or bypass check_same_thread
    if DATABASE_URL.startswith("sqlite"):
        engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
    else:
        engine = create_engine(DATABASE_URL)
        
    print(f"Connected successfully to: {engine.url.drivername}")

    with engine.begin() as conn:
        for table in TABLES_TO_DROP:
            print(f"Dropping table: {table}...")
            # PostgreSQL supports CASCADE to clean up dependent tables/foreign key constraints
            if engine.dialect.name == "postgresql":
                conn.execute(text(f'DROP TABLE IF EXISTS "{table}" CASCADE;'))
            else:
                conn.execute(text(f'DROP TABLE IF EXISTS "{table}";'))
            print(f"Successfully dropped table: {table}")

    print("\nDatabase cleanup completed successfully.")

except Exception as e:
    print(f"Error occurred during database cleanup: {e}")
    sys.exit(1)
