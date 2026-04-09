import sqlite3
import os

db_path = 'backend/houses.db'
conn = sqlite3.connect(db_path)
cursor = conn.cursor()

cols = [
    ("listings", "living_rooms", "INTEGER"),
    ("listings", "kitchens", "INTEGER"),
    ("listing_images", "room_expected", "VARCHAR"),
    ("listing_images", "room_predicted", "VARCHAR"),
    ("listing_images", "detected_features", "VARCHAR"),
]

for table, col, type in cols:
    try:
        cursor.execute(f"ALTER TABLE {table} ADD COLUMN {col} {type}")
        print(f"Added {col} to {table}")
    except Exception as e:
        print(f"{col}: {e}")

conn.commit()
conn.close()
print("Migration completed")
