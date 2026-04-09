from app.database import SessionLocal
from app import models

db = SessionLocal()
inquiries = db.query(models.Inquiry).all()
print(f"Total inquiries: {len(inquiries)}")
for i in inquiries:
    print(f"ID: {i.id}, ListingID: {i.listing_id}, Name: {i.name}, Status: {i.status}")
db.close()
