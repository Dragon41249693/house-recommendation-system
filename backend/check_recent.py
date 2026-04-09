from backend.app.database import SessionLocal
from backend.app import models

def check_recent():
    db = SessionLocal()
    try:
        listings = db.query(models.Listing).order_by(models.Listing.id.desc()).limit(5).all()
        for l in listings:
            print(f"ID: {l.id}, Title: {l.title}, Legal: {l.legal_docs}, ID: {l.identity_docs}")
    finally:
        db.close()

if __name__ == "__main__":
    check_recent()
