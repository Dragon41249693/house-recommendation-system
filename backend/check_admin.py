import sqlite3, os
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "houses.db")
conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()
cur.execute("SELECT email FROM users WHERE role='admin'")
email = cur.fetchone()[0]
print(f"EXACT EMAIL: [{email}]")
conn.close()
