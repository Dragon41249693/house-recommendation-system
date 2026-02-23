import sys
import os

# Put backend in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import Base, engine
from app import models

print("Dropping all tables to sync new schema (image_url, etc.)...")
Base.metadata.drop_all(bind=engine)
Base.metadata.create_all(bind=engine)

import sqlite3
DB_PATH = os.path.join(os.getcwd(), 'backend', 'houses.db')
conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

print("\n--- Listing Table Columns ---")
cursor.execute('PRAGMA table_info(listings)')
print([row[1] for row in cursor.fetchall()])

print("\n--- User Table Columns ---")
cursor.execute('PRAGMA table_info(users)')
print([row[1] for row in cursor.fetchall()])

conn.close()
print("\nDatabase is now synchronized with all new features.")
