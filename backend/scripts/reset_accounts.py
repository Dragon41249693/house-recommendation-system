import sys
import os
import sqlite3

# Add backend to path
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.database import SessionLocal
from app.models import User
from app.auth import get_password_hash

def ensure_users():
    db = SessionLocal()
    
    users_to_create = [
        ("admin@dreamhome.com", "admin123", "admin", "Dream", "Admin"),
        ("landlord@dreamhome.com", "landlord123", "landlord", "Dream", "Landlord"),
        ("user@dreamhome.com", "user123", "user", "Dream", "Tenant")
    ]
    
    for email, password, role, fname, lname in users_to_create:
        existing = db.query(User).filter(User.email == email).first()
        if existing:
            db.delete(existing)
            db.commit()
        
        new_u = User(
            email=email,
            hashed_password=get_password_hash(password),
            role=role,
            first_name=fname,
            last_name=lname,
            is_active=True
        )
        db.add(new_u)
        print(f"Created/Reset {role}: {email}")
        
    db.commit()
    db.close()

if __name__ == "__main__":
    ensure_users()
