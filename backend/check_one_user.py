from backend.app.database import SessionLocal
from backend.app import models

def check_one():
    db = SessionLocal()
    try:
        u = db.query(models.User).filter(models.User.id == 4).first()
        if u:
            print(f"ID: {u.id}, Email: {u.email}, Name: {u.first_name} {u.last_name}")
        else:
            print("User 4 not found.")
    finally:
        db.close()

if __name__ == "__main__":
    check_one()
