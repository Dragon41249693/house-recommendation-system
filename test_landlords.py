import sys
import os
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app import models

db = SessionLocal()
try:
    print("Fetching landlords...")
    landlords = db.query(models.User).filter(models.User.role == "landlord", models.User.verification_status == "verified").all()
    print(f"Found {len(landlords)} landlords")
    for l in landlords:
        count = db.query(models.Listing).filter(models.Listing.landlord_id == l.id, models.Listing.status == "approved").count()
        print(f"Landlord {l.id}: {count} listings")
except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
finally:
    db.close()
