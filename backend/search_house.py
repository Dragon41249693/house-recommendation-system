from app.database import SessionLocal
from app import models

db = SessionLocal()
houses = db.query(models.Listing).filter(models.Listing.title.ilike('%2 Bed Apartment in 100%')).all()
print(f"Results: {len(houses)}")
for h in houses:
    print(f"ID: {h.id}, HouseID: {h.house_id}")
db.close()
