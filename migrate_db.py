import sqlite3
import os

DB_PATH = os.path.join('backend', 'houses.db')
if not os.path.exists(DB_PATH):
    print(f"Database {DB_PATH} not found.")
    exit(1)

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Check current columns
cursor.execute('PRAGMA table_info(listings)')
columns = [row[1] for row in cursor.fetchall()]

missing_columns = [
    ('bedroom_image', 'TEXT'),
    ('kitchen_image', 'TEXT'),
    ('bathroom_image', 'TEXT'),
    ('has_pool', 'BOOLEAN DEFAULT 0'),
    ('has_garage', 'BOOLEAN DEFAULT 0'),
    ('has_gym', 'BOOLEAN DEFAULT 0')
]

for col_name, col_type in missing_columns:
    if col_name not in columns:
        print(f"Adding column {col_name} to listings table...")
        try:
            cursor.execute(f'ALTER TABLE listings ADD COLUMN {col_name} {col_type}')
        except Exception as e:
            print(f"Error adding {col_name}: {e}")

conn.commit()
conn.close()
print("Migration complete.")
