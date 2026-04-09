from backend.app.database import SessionLocal
from backend.app import models

def check_owner():
    db = SessionLocal()
    try:
        l = db.query(models.Listing).order_by(models.Listing.id.desc()).first()
        if l:
            user = db.query(models.User).filter(models.User.id == l.landlord_id).first()
            name = f"{user.first_name} {user.last_name}" if user else "Unknown"
            print(f"ID: {l.id}, Title: {l.title}, Owner: {name}")
            print(f"Legal Docs: {l.legal_docs}")
            print(f"Identity Docs: {l.identity_docs}")
    finally:
        db.close()

if __name__ == "__main__":
    check_owner()
