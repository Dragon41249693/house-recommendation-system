from backend.app.database import SessionLocal, engine
from backend.app import models
from sqlalchemy import inspect

def check_schema():
    inspector = inspect(engine)
    columns = [c['name'] for c in inspector.get_columns('listings')]
    print("Listings columns:", columns)
    
    db = SessionLocal()
    try:
        latest = db.query(models.Listing).order_by(models.Listing.id.desc()).first()
        if latest:
            print("Latest Listing ID:", latest.id)
            print("Legal Docs:", latest.legal_docs)
            print("Identity Docs:", latest.identity_docs)
        else:
            print("No listings found.")
    finally:
        db.close()

if __name__ == "__main__":
    check_schema()
