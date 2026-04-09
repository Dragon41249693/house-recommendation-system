from backend.app.database import SessionLocal
from backend.app import models

def check_users():
    db = SessionLocal()
    try:
        users = db.query(models.User).all()
        for u in users:
            print(f"ID: {u.id}, Email: {u.email}, Name: {u.first_name} {u.last_name}")
    finally:
        db.close()

if __name__ == "__main__":
    check_users()
