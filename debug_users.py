import sqlite3
import os

path = "backend/houses.db"
if os.path.exists(path):
    conn = sqlite3.connect(path)
    cursor = conn.cursor()
    cursor.execute("SELECT id, email, role FROM users")
    rows = cursor.fetchall()
    print(f"Total users: {len(rows)}")
    for row in rows:
        print(row)
    conn.close()
else:
    print("DB not found")
