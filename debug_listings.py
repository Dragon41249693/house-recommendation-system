import sqlite3
import os

path = "backend/houses.db"
if os.path.exists(path):
    conn = sqlite3.connect(path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM listings")
    rows = cursor.fetchall()
    print(f"Total listings: {len(rows)}")
    for row in rows:
        print(dict(row))
    conn.close()
else:
    print("DB not found")
