import sys
import os

# Put backend in path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app import models, auth

def seed():
    db = SessionLocal()
    try:
        # Check if admin exists
        admin = db.query(models.User).filter(models.User.email == "admin@dreamhome.com").first()
        if not admin:
            print("Creating default admin account...")
            admin = models.User(
                email="admin@dreamhome.com",
                hashed_password=auth.get_password_hash("admin123"),
                role="admin",
                first_name="DreamHome",
                last_name="Admin",
                verification_status="verified",
                is_active=True
            )
            db.add(admin)
        
        # Check if landlord exists
        landlord = db.query(models.User).filter(models.User.email == "landlord@dreamhome.com").first()
        if not landlord:
            print("Creating default landlord account...")
            landlord = models.User(
                email="landlord@dreamhome.com",
                hashed_password=auth.get_password_hash("landlord123"),
                role="landlord",
                first_name="Kenyan",
                last_name="Landlord",
                verification_status="verified",
                is_active=True
            )
            db.add(landlord)
        
        db.commit()
        print("\nSeed data created successfully!")
        print("-" * 30)
        print("Admin Credentials:")
        print("  Email: admin@dreamhome.com")
        print("  Pass:  admin123")
        print("-" * 30)
        print("Landlord Credentials:")
        print("  Email: landlord@dreamhome.com")
        print("  Pass:  landlord123")
        print("-" * 30)
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed()
