import requests

def test_api():
    base_url = "http://127.0.0.1:8000"
    # Need to login as admin to test this
    # But wait, I can just mock the DB result in one test script
    pass

if __name__ == "__main__":
    # Actually, I'll just check the dict creation in a python script
    from backend.app.database import SessionLocal
    from backend.app import models, schemas
    db = SessionLocal()
    try:
        l = db.query(models.Listing).order_by(models.Listing.id.desc()).first()
        if l:
            res = schemas.ListingResponse.from_orm(l).dict()
            print("API Result Keys:", res.keys())
            print("Legal Docs in dict:", res.get("legal_docs"))
            print("Identity Docs in dict:", res.get("identity_docs"))
    finally:
        db.close()
