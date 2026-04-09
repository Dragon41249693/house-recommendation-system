"""
Create a test admin account for the Admin Command Center
Run this script once to set up your admin credentials
"""
import sys
sys.path.append('backend')

from app.database import SessionLocal
from app import models, auth

def create_admin():
    db = SessionLocal()
    
    # Check if admin already exists
    existing_admin = db.query(models.User).filter(models.User.email == "admin@dreamhome.com").first()
    if existing_admin:
        print("🔄 Admin account exists, resetting password...")
        existing_admin.hashed_password = auth.get_password_hash("admin123")
        existing_admin.role = "admin"
        existing_admin.is_active = True
        existing_admin.verification_status = "verified"
        db.commit()
        print("✅ Admin password reset to: admin123")
        return
    
    # Create new admin
    admin_user = models.User(
        email="admin@dreamhome.com",
        hashed_password=auth.get_password_hash("admin123"),  # Change this password!
        role="admin",
        first_name="System",
        last_name="Administrator",
        phone="+1-555-ADMIN",
        is_active=True,
        verification_status="verified"
    )
    
    db.add(admin_user)
    db.commit()
    db.refresh(admin_user)
    
    print("🎉 Admin account created successfully!")
    print(f"   Email: admin@dreamhome.com")
    print(f"   Password: admin123")
    print(f"   ⚠️  IMPORTANT: Change this password after first login!")
    
    db.close()

if __name__ == "__main__":
    create_admin()
