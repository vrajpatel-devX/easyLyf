from db import engine, Base
import models
from sqlalchemy import text

# Drop the notes table
with engine.connect() as conn:
    conn.execute(text("DROP TABLE IF EXISTS notes"))
    conn.commit()

# Recreate all tables (this will recreate 'notes' with new schema)
Base.metadata.create_all(bind=engine)
print("Notes table recreated successfully.")
