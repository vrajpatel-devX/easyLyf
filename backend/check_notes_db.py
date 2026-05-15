import sqlite3

conn = sqlite3.connect('easylyf.db')
cursor = conn.cursor()

# Check notes table columns
cursor.execute("PRAGMA table_info(notes)")
columns = cursor.fetchall()

print("Columns in 'notes' table:")
for col in columns:
    print(col)

conn.close()
