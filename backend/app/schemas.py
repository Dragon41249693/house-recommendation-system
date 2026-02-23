from datetime import datetime
from pydantic import BaseModel
from typing import Optional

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

    class Config:
        from_attributes = True

class UserAuthResponse(BaseModel):
    user: UserResponse
    access_token: str
    token_type: str


class ListingCreate(BaseModel):
    title: str
    description: str
    price: float
    zipcode: str
    house_type: str


class ListingResponse(ListingCreate):
    id: int
    status: str
    image_url: Optional[str] = None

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
    listing_id: int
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
