import sys
import os

# Put backend in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import Base, engine
from app import models

print("Dropping and recreating all tables...")
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

import sqlite3
DB_PATH = os.path.join(os.getcwd(), 'backend', 'houses.db')
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()
cursor.execute('PRAGMA table_info(users)')
print("Columns in 'users' table:")
print([row[1] for row in cursor.fetchall()])
conn.close()
