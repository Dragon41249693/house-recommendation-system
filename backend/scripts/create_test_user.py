import sys
import os

# Add parent directory to path to import app modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal
from app.models import User
from app.auth import get_password_hash

def create_user():
    db = SessionLocal()
    email = "test@example.com"
    password = "password123"
    
    # Check if user exists
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        print(f"User {email} already exists. Deleting...")
        db.delete(existing_user)
        db.commit()
    
    # Create new user
    hashed_password = get_password_hash(password)
    new_user = User(
        email=email,
        hashed_password=hashed_password,
        role="user",
        first_name="Test",
        last_name="User",
        is_active=True
    )
    
    db.add(new_user)
    db.commit()
    print(f"User {email} created successfully with password '{password}'")
    db.close()

if __name__ == "__main__":
    create_user()
