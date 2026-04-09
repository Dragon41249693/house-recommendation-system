from backend.app.database import SessionLocal
from backend.app import models

def check_ruth():
    db = SessionLocal()
    try:
        user = db.query(models.User).filter(models.User.email.like('%ruth%')).first()
        if user:
            print(f"User: {user.email}, ID: {user.id}")
            listings = db.query(models.Listing).filter(models.Listing.landlord_id == user.id).all()
            for l in listings:
                print(f"Listing ID: {l.id}, Title: {l.title}, Legal: {l.legal_docs}, ID: {l.identity_docs}")
        else:
            print("User Ruth not found.")
    finally:
        db.close()

if __name__ == "__main__":
    check_ruth()
