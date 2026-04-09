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
    
    # Verification Fields
    verification_status = Column(String, default="pending") # pending / verified / rejected
    national_id_path = Column(String, nullable=True)
    kra_pin_path = Column(String, nullable=True)
    selfie_path = Column(String, nullable=True)
    phone_verified = Column(Boolean, default=False)
    is_premium = Column(Boolean, default=False)
    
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
    town = Column(String, nullable=True)
    county = Column(String, nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    bedrooms = Column(Integer, nullable=True)
    bathrooms = Column(Float, nullable=True)
    living_rooms = Column(Integer, nullable=True)
    kitchens = Column(Integer, nullable=True)
    area_sqft = Column(Integer, nullable=True)
    house_type = Column(String, default="House")  # House, Bedsitter, Single Room, Apartment
    
    # Amenities
    has_pool = Column(Boolean, default=False)
    has_garage = Column(Boolean, default=False)
    has_gym = Column(Boolean, default=False)
    
    # Multiple Images Support
    image_url = Column(String, nullable=True)  # Main image
    bedroom_image = Column(String, nullable=True)  # Bedroom image
    kitchen_image = Column(String, nullable=True)  # Kitchen image
    bathroom_image = Column(String, nullable=True)  # Bathroom image
    # Verification Docs
    legal_docs = Column(String, nullable=True)     # Title deed / Lease agreement
    identity_docs = Column(String, nullable=True)  # Passport / National ID
    is_physically_verified = Column(Boolean, default=False)
    
    status = Column(String, default="pending")  # pending / approved / rejected
    created_at = Column(DateTime, default=datetime.utcnow)

    # AI Pipeline Metadata
    ai_validation_result = Column(String, nullable=True) # JSON string
    feature_vector = Column(String, nullable=True)      # Large JSON string / vector
    
    # Reports & Feedback
    views = Column(Integer, default=0)
    admin_advice = Column(String, nullable=True)

    landlord = relationship("User")
    images = relationship("ListingImage", back_populates="listing")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("listings.id"), nullable=True) # Optional if rating a person directly
    reviewer_id = Column(Integer, ForeignKey("users.id"))
    target_id = Column(Integer, ForeignKey("users.id")) # Person being reviewed
    rating = Column(Integer) # 1-5
    comment = Column(String)
    review_type = Column(String) # tenant_to_landlord, landlord_to_tenant
    created_at = Column(DateTime, default=datetime.utcnow)

    listing = relationship("Listing")
    reviewer = relationship("User", foreign_keys=[reviewer_id])
    target = relationship("User", foreign_keys=[target_id])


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

class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String)
    message = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class ListingImage(Base):
    __tablename__ = "listing_images"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("listings.id"))
    image_url = Column(String)
    room_type_label = Column(String) # Label provided by landlord (e.g. Living Room 1)
    room_expected = Column(String) # Class expected (e.g. Living Room)
    room_predicted = Column(String, nullable=True) # CNN Prediction
    predicted_room = Column(String, nullable=True) # CNN Prediction (alias for compatibility)
    confidence = Column(Float, nullable=True)
    detected_features = Column(String, nullable=True) # JSON string or comma-separated list
    heatmap_url = Column(String, nullable=True) # Base64 string
    model_explanation = Column(String, nullable=True)
    status = Column(String, default="pending") # pending / approved / rejected / correction_needed
    created_at = Column(DateTime, default=datetime.utcnow)

    listing = relationship("Listing", back_populates="images")


class UnseenPrediction(Base):
    __tablename__ = "unseen_predictions"

    id = Column(Integer, primary_key=True, index=True)
    image_url = Column(String)
    prediction = Column(String)
    confidence = Column(Float)
    heatmap_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class ModelMetric(Base):
    __tablename__ = "model_metrics"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String) # e.g. "CNN Validation", "Room Classification"
    epoch = Column(Integer)
    accuracy = Column(Float)
    loss = Column(Float)
    val_accuracy = Column(Float)
    val_loss = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)