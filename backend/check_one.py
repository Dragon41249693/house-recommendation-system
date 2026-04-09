from backend.app.database import SessionLocal
from backend.app import models

def check_one():
    db = SessionLocal()
    try:
        l = db.query(models.Listing).order_by(models.Listing.id.desc()).first()
        if l:
            print(f"ID: {l.id}")
            print(f"Title: {l.title}")
            print(f"Legal Docs: {l.legal_docs}")
            print(f"Identity Docs: {l.identity_docs}")
            print(f"Landlord ID: {l.landlord_id}")
    finally:
        db.close()

if __name__ == "__main__":
    check_one()
