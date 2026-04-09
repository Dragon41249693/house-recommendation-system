import sqlite3
import os

path = "backend/houses.db"
if os.path.exists(path):
    conn = sqlite3.connect(path)
    cursor = conn.cursor()
    cursor.execute("PRAGMA table_info(listings)")
    rows = cursor.fetchall()
    names = [row[1] for row in rows]
    print(names)
    conn.close()
else:
    print("DB not found")
