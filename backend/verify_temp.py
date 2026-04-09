from app.database import SessionLocal
from app import models, auth
import sys

db = SessionLocal()
email = 'landlord@dreamhome.com'
password = 'landlord123'
user = db.query(models.User).filter(models.User.email == email).first()
print(f'-- User: {email} --')
print(f'-- Found: {user is not None} --')
if user:
    match = auth.verify_password(password, user.hashed_password)
    print(f'-- Password match: {match} --')
    print(f'-- Role: {user.role} --')
    print(f'-- Active: {user.is_active} --')
else:
    print('-- User not found! --')
db.close()
