import sqlite3

def check_categories():
    conn = sqlite3.connect('easyLyf.db')
    cursor = conn.cursor()
    
    print("Categories in DB:")
    cursor.execute("SELECT id, name, module, color FROM categories")
    rows = cursor.fetchall()
    for row in rows:
        print(row)
    
    conn.close()

if __name__ == "__main__":
    check_categories()
