import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app_paths import get_default_sqlite_url

load_dotenv()

# Packaged app me relative path (./easylyf.db) galat folder me banta hai —
# get_default_sqlite_url() hamesha writable absolute path deta hai.
DATABASE_URL = os.getenv("DATABASE_URL") or get_default_sqlite_url()

# For SQLite, we need connect_args to allow multi-threaded access
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency that provides a database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
