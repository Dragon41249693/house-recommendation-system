import sys
import os
import json
from datetime import datetime

# Put backend in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app import models

def seed_listings():
    db = SessionLocal()
    try:
        landlord = db.query(models.User).filter(models.User.role == "landlord").first()
        if not landlord:
            print("Run seed_data.py first!")
            return

        print("Seeding properties with AI analysis reports...")
        
        # 1. Main Property
        l1 = models.Listing(
            title="Modern Kileleshwa Apartment",
            description="Premium 3-bedroom apartment with AI-verified amenities.",
            price=85000.0,
            zipcode="00100",
            town="Nairobi",
            county="Nairobi",
            landlord_id=landlord.id,
            house_id="house_seed_1",
            house_type="Apartment",
            bedrooms=3,
            bathrooms=2.0,
            status="pending",
            image_url="http://127.0.0.1:8000/images/seed_1.jpg"
        )
        db.add(l1)
        db.flush() # Get ID
        
        # 2. Photos for the property
        images = [
            {
                "url": "http://127.0.0.1:8000/images/seed_living.jpg",
                "label": "Living Room 1",
                "expected": "Living Room",
                "predicted": "Living Room",
                "conf": 0.98,
                "features": "Sofa, TV, Rug",
                "explanation": "High confidence match due to presence of standard living room furniture and layout."
            },
            {
                "url": "http://127.0.0.1:8000/images/seed_bed.jpg",
                "label": "Master Bedroom",
                "expected": "Bedroom",
                "predicted": "Bedroom",
                "conf": 0.94,
                "features": "Bed, Wardrobe",
                "explanation": "Detected bed structures and soft lighting common in bedrooms."
            },
            {
                "url": "http://127.0.0.1:8000/images/seed_kitchen.jpg",
                "label": "Main Kitchen",
                "expected": "Kitchen",
                "predicted": "Kitchen",
                "conf": 0.89,
                "features": "Stove, Sink, Cabinets",
                "explanation": "Industrial kitchen equipment and tiled surfaces detected."
            },
            {
                "url": "http://127.0.0.1:8000/images/seed_mismatch.jpg",
                "label": "Balcony View",
                "expected": "Exterior",
                "predicted": "Living Room",
                "conf": 0.52,
                "features": "Chair, Window",
                "explanation": "Model confused by indoor/outdoor transitions and seating furniture."
            }
        ]
        
        for img_data in images:
            img = models.ListingImage(
                listing_id=l1.id,
                image_url=img_data["url"],
                room_type_label=img_data["label"],
                room_expected=img_data["expected"],
                room_predicted=img_data["predicted"],
                confidence=img_data["conf"],
                detected_features=img_data["features"],
                model_explanation=img_data["explanation"],
                status="approved" if img_data["expected"] == img_data["predicted"] else "pending"
            )
            db.add(img)

        # 3. Add advice
        l1.admin_advice = "The Balcony view was misclassified as a living room by the AI. Please verify if it's an enclosed space."

        db.commit()
        print(f"Successfully seeded property {l1.id} with {len(images)} room analysis records.")
        print(f"Admin can view report at: http://127.0.0.1:5174/listing/{l1.id}/report")
        
    except Exception as e:
        print(f"Error seeding listing data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_listings()
