from datetime import datetime
from pydantic import BaseModel
from typing import Optional, List

class UserCreate(BaseModel):
    email: str
    password: str
    role: str = "user"
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None


class UserResponse(BaseModel):
    id: int
    email: str
    role: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    verification_status: str
    phone_verified: bool
    is_premium: bool

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    listing_id: Optional[int] = None
    target_id: int
    rating: int
    comment: str
    review_type: str # tenant_to_landlord, landlord_to_tenant


class ReviewResponse(ReviewCreate):
    id: int
    reviewer_name: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class UserAuthResponse(BaseModel):
    user: UserResponse
    access_token: str
    token_type: str


class ListingCreate(BaseModel):
    title: Optional[str] = None
    description: str
    price: float
    zipcode: str
    town: Optional[str] = None
    county: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    bedrooms: Optional[int] = None
    bathrooms: Optional[float] = None
    area_sqft: Optional[int] = None
    living_rooms: Optional[int] = 1
    kitchens: Optional[int] = 1
    house_type: str
    has_pool: Optional[bool] = False
    has_garage: Optional[bool] = False
    has_gym: Optional[bool] = False

class ListingImageResponse(BaseModel):
    id: int
    image_url: str
    room_type_label: str
    room_expected: str
    room_predicted: Optional[str]
    confidence: Optional[float]
    detected_features: Optional[str]
    heatmap_url: Optional[str]
    model_explanation: Optional[str]
    status: str

    class Config:
        from_attributes = True


class ListingResponse(ListingCreate):
    id: int
    status: str
    image_url: Optional[str] = None
    is_physically_verified: bool
    landlord_id: int
    views: Optional[int] = 0
    admin_advice: Optional[str] = None
    legal_docs: Optional[str] = None
    identity_docs: Optional[str] = None
    images: List[ListingImageResponse] = []

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    first_name: Optional[str] = None

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None

class InquiryCreate(BaseModel):
    listing_id: Optional[int] = None
    house_id: Optional[str] = None
    name: str
    email: str
    phone: str
    message: str

class InquiryReply(BaseModel):
    reply: str
    status: str # accepted / declined

class InquiryResponse(InquiryCreate):
    id: int
    reply: Optional[str] = None
    status: str
    created_at: datetime
    listing_title: Optional[str] = None

    class Config:
        from_attributes = True

class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ContactMessageCreate(BaseModel):
    name: str
    email: str
    message: str

class ContactMessageResponse(ContactMessageCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True
