import sqlite3
import os

db_path = "easylyf.db"

def check_tables():
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [row[0] for row in cursor.fetchall()]
    print(f"Tables in DB: {tables}")
    conn.close()

if __name__ == "__main__":
    check_tables()
