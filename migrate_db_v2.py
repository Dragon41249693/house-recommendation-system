import sqlite3
import os

DB_PATH = os.path.join('backend', 'houses.db')
if not os.path.exists(DB_PATH):
    print(f"Database {DB_PATH} not found.")
    exit(1)

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

# Check current columns in listings
cursor.execute('PRAGMA table_info(listings)')
columns = [row[1] for row in cursor.fetchall()]

missing_columns = [
    ('town', 'TEXT'),
    ('county', 'TEXT'),
    ('latitude', 'REAL'),
    ('longitude', 'REAL'),
    ('bedrooms', 'INTEGER'),
    ('bathrooms', 'REAL'),
    ('area_sqft', 'INTEGER'),
    ('bedroom_image', 'TEXT'),
    ('kitchen_image', 'TEXT'),
    ('bathroom_image', 'TEXT')
]

for col_name, col_type in missing_columns:
    if col_name not in columns:
        print(f"Adding column {col_name} to listings table...")
        try:
            cursor.execute(f'ALTER TABLE listings ADD COLUMN {col_name} {col_type}')
        except Exception as e:
            print(f"Error adding {col_name}: {e}")

# Also check users table for missing fields if any
cursor.execute('PRAGMA table_info(users)')
user_columns = [row[1] for row in cursor.fetchall()]

missing_user_columns = [
    ('verification_status', 'TEXT'),
    ('national_id_path', 'TEXT'),
    ('kra_pin_path', 'TEXT'),
    ('selfie_path', 'TEXT'),
    ('phone_verified', 'BOOLEAN'),
    ('is_premium', 'BOOLEAN')
]

for col_name, col_type in missing_user_columns:
    if col_name not in user_columns:
        print(f"Adding column {col_name} to users table...")
        try:
            cursor.execute(f'ALTER TABLE users ADD COLUMN {col_name} {col_type}')
        except Exception as e:
            print(f"Error adding {col_name} to users: {e}")

conn.commit()
conn.close()
print("Migration check complete.")
