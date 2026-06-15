from db import engine, Base
import models
from sqlalchemy import text

# Drop and recreate tables to ensure schema consistency
with engine.connect() as conn:
    conn.execute(text("DROP TABLE IF EXISTS categories"))
    conn.commit()

Base.metadata.create_all(bind=engine)
print("Categories table recreated successfully.")
