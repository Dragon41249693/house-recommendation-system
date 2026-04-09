import sqlite3
import os

db_path = 'backend/houses.db'
if not os.path.exists(db_path):
    print(f"Error: {db_path} not found")
    exit(1)

conn = sqlite3.connect(db_path)
cursor = conn.cursor()

try:
    cursor.execute('ALTER TABLE listing_images ADD COLUMN heatmap_url VARCHAR')
    print("Added heatmap_url")
except Exception as e:
    print(f"heatmap_url: {e}")

try:
    cursor.execute('ALTER TABLE listing_images ADD COLUMN model_explanation VARCHAR')
    print("Added model_explanation")
except Exception as e:
    print(f"model_explanation: {e}")

conn.commit()
conn.close()
print("Migration completed")
