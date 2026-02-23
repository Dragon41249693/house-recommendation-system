from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="user")  # user / landlord / admin
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    phone = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    verification_status = Column(String, default="pending") # pending / verified / rejected (for landlords)
    created_at = Column(DateTime, default=datetime.utcnow)


class Listing(Base):
    __tablename__ = "listings"

    id = Column(Integer, primary_key=True, index=True)
    house_id = Column(String, unique=True, index=True) # Recommender ID
    landlord_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    description = Column(String)
    price = Column(Float)
    zipcode = Column(String)
    house_type = Column(String, default="House")  # House, Bedsitter, Single Room, Apartment
    
    # Multiple Images Support
    image_url = Column(String, nullable=True)  # Main image
    bedroom_image = Column(String, nullable=True)  # Bedroom image
    kitchen_image = Column(String, nullable=True)  # Kitchen image
    bathroom_image = Column(String, nullable=True)  # Bathroom image
    legal_docs = Column(String, nullable=True)     # Legal document path
    
    status = Column(String, default="pending")  # pending / approved / rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    landlord = relationship("User")

class Inquiry(Base):
    __tablename__ = "inquiries"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("listings.id"))
    name = Column(String)
    email = Column(String)
    phone = Column(String)
    message = Column(String)
    reply = Column(String, nullable=True)
    status = Column(String, default="pending") # pending / accepted / declined
    created_at = Column(DateTime, default=datetime.utcnow)

    listing = relationship("Listing")

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("listings.id"))
    reporter_id = Column(Integer, ForeignKey("users.id"))
    reason = Column(String)
    status = Column(String, default="pending") # pending / resolved / dismissed
    created_at = Column(DateTime, default=datetime.utcnow)

    listing = relationship("Listing")
    reporter = relationship("User")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    message = Column(String)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User")