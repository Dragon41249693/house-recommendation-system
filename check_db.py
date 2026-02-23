import sqlite3
import os

db_paths = ["houses.db", "backend/houses.db"]

for path in db_paths:
    if os.path.exists(path):
        print(f"--- Checking {path} ---")
        try:
            conn = sqlite3.connect(path)
            cursor = conn.cursor()
            cursor.execute("SELECT email, first_name FROM users")
            rows = cursor.fetchall()
            if not rows:
                print("0 rows found.")
            for row in rows:
                print(row)
            conn.close()
        except Exception as e:
            print(f"Error: {e}")
    else:
        print(f"--- {path} does not exist ---")
