import os
import shutil
import uuid
from typing import List, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from . import models, schemas, auth
from .database import SessionLocal, engine
from .recommender import load_data, recommend_houses, add_house, filter_houses

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="DreamHome Community API")

# Allow CORS for Frontend (React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://0.0.0.0:5173",
        "http://0.0.0.0:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static Files
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "data")
IMAGES_DIR = os.path.join(DATA_DIR, "images")
DOCS_DIR = os.path.join(DATA_DIR, "docs")
GROUPED_IMAGES_DIR = r"C:\Users\user\Documents\House_recommender\Dataset\Grouped_Images"

for d in [IMAGES_DIR, DOCS_DIR]:
    if not os.path.exists(d):
        os.makedirs(d)

app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")
app.mount("/docs", StaticFiles(directory=DOCS_DIR), name="docs")
if os.path.exists(GROUPED_IMAGES_DIR):
    app.mount("/grouped_images", StaticFiles(directory=GROUPED_IMAGES_DIR), name="grouped_images")

# --- Dependencies ---
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    payload = auth.decode_token(token)
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    email: str = payload.get("sub")
    if email is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user

def authorize_roles(allowed_roles: List[str]):
    def decorator(current_user: models.User = Depends(get_current_user)):
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Role '{current_user.role}' is not authorized for this action"
            )
        return current_user
    return decorator

# --- Startup ---
@app.on_event("startup")
async def startup_event():
    load_data()

@app.get("/")
def root(db: Session = Depends(get_db)):
    # Check DB
    try:
        user_count = db.query(models.User).count()
        db_status = "Connected"
    except Exception as e:
        db_status = f"Error: {str(e)}"

    # Check Recommender
    from . import recommender
    recommender_status = "Ready" if recommender.HOUSE_IDS is not None else "Not Loaded"
    
    return {
        "status": "Online",
        "database": {
            "status": db_status,
            "connected_users": user_count if db_status == "Connected" else 0
        },
        "recommender": {
            "status": recommender_status,
            "total_houses": len(recommender.HOUSE_IDS) if recommender_status == "Ready" else 0
        },
        "message": "Welcome to DreamHome Community API"
    }

# ---------------- AUTH ENDPOINTS -----------------

@app.post("/register", response_model=schemas.UserAuthResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    new_user = models.User(
        email=user.email,
        hashed_password=auth.get_password_hash(user.password),
        role=user.role,
        first_name=user.first_name,
        last_name=user.last_name,
        phone=user.phone
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Auto-login after registration
    access_token = auth.create_access_token(data={"sub": new_user.email, "role": new_user.role})
    return {
        "user": new_user,
        "access_token": access_token,
        "token_type": "bearer"
    }

@app.post("/login", response_model=schemas.Token)
def login(email: str = Form(...), password: str = Form(...), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not auth.verify_password(password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    access_token = auth.create_access_token(data={"sub": user.email, "role": user.role})
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "role": user.role,
        "first_name": user.first_name
    }

# ---------------- HOUSE ENDPOINTS ----------------

@app.get("/houses")
def get_houses(
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    zipcode: Optional[str] = None,
    landlord_id: Optional[int] = None,
    description: Optional[str] = None,
    bedrooms: Optional[int] = None,
    bathrooms: Optional[float] = None,
    house_type: Optional[str] = None
):
    if description:
        results = recommend_houses(
            description=description,
            min_price=min_price,
            max_price=max_price,
            location=zipcode,
            status="approved",
            bedrooms=bedrooms,
            bathrooms=bathrooms,
            house_type=house_type,
            top_k=50
        )
        # Note: recommend_houses doesn't filter by landlord_id yet, but we can filter results
        if landlord_id:
            results = [r for r in results if r.get("landlord_id") == str(landlord_id)]
            
        # Post-process for local grouped images
        for r in results:
            house_id = r.get("house_id")
            local_path = os.path.join(GROUPED_IMAGES_DIR, house_id)
            if os.path.exists(local_path):
                # Check for specific files to ensure they exist, effectively setting the URL
                if os.path.exists(os.path.join(local_path, "frontal.jpg")):
                    r["image_url"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/frontal.jpg"
                if os.path.exists(os.path.join(local_path, "bedroom.jpg")):
                    r["bedroom_image"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/bedroom.jpg"
                if os.path.exists(os.path.join(local_path, "kitchen.jpg")):
                    r["kitchen_image"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/kitchen.jpg"
                if os.path.exists(os.path.join(local_path, "bathroom.jpg")):
                    r["bathroom_image"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/bathroom.jpg"
                    
        return results
    else:
        df = filter_houses(
            min_price=min_price, 
            max_price=max_price, 
            location=zipcode, 
            landlord_id=landlord_id,
            bedrooms=bedrooms,
            bathrooms=bathrooms,
            house_type=house_type
        )
        if df.empty: return []
        
        results = []
        for _, row in df.iterrows():
            house_id = str(row.get("house_id", "unknown"))
            
            # Start with DB/CSV values
            image_url = row.get("image_url")
            bedroom_image = row.get("bedroom_image")
            kitchen_image = row.get("kitchen_image")
            bathroom_image = row.get("bathroom_image")
            
            # Check for local grouped images override
            local_path = os.path.join(GROUPED_IMAGES_DIR, house_id)
            if os.path.exists(local_path):
                if os.path.exists(os.path.join(local_path, "frontal.jpg")):
                    image_url = f"http://127.0.0.1:8000/grouped_images/{house_id}/frontal.jpg"
                if os.path.exists(os.path.join(local_path, "bedroom.jpg")):
                    bedroom_image = f"http://127.0.0.1:8000/grouped_images/{house_id}/bedroom.jpg"
                if os.path.exists(os.path.join(local_path, "kitchen.jpg")):
                    kitchen_image = f"http://127.0.0.1:8000/grouped_images/{house_id}/kitchen.jpg"
                if os.path.exists(os.path.join(local_path, "bathroom.jpg")):
                    bathroom_image = f"http://127.0.0.1:8000/grouped_images/{house_id}/bathroom.jpg"

            results.append({
                "house_id": house_id,
                "price": float(row["price"]) if row.get("price") else 0.0,
                "zipcode": int(row["zipcode"]) if row.get("zipcode") else 0,
                "bedrooms": int(row["bedrooms"]) if row.get("bedrooms") else 0,
                "bathrooms": float(row["bathrooms"]) if row.get("bathrooms") else 0.0,
                "area_sqft": int(row["area_sqft"]) if row.get("area_sqft") else 0,
                "image_url": image_url,
                "bedroom_image": bedroom_image,
                "kitchen_image": kitchen_image,
                "bathroom_image": bathroom_image,
                "landlord_phone": row.get("landlord_phone"),
                "legal_docs": row.get("legal_docs"),
                "description": row.get("description"),
                "score": None
            })
        return results[:50]

@app.post("/houses/upload")
async def upload_house(
    bedrooms: int = Form(...),
    bathrooms: float = Form(...),
    area_sqft: int = Form(...),
    zipcode: int = Form(...),
    price: float = Form(...),
    landlord_phone: str = Form(...),
    house_type: str = Form("House"),  # House, Bedsitter, Single Room, Apartment
    description: Optional[str] = Form(None),
    image: UploadFile = File(...),  # Main image (required)
    bedroom_image: Optional[UploadFile] = File(None),  # Bedroom image (optional)
    kitchen_image: Optional[UploadFile] = File(None),  # Kitchen image (optional)
    bathroom_image: Optional[UploadFile] = File(None),  # Bathroom image (optional)
    legal_doc: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    try:
        # Save main image
        img_ext = os.path.splitext(image.filename)[1]
        img_name = f"{uuid.uuid4().hex}{img_ext}"
        img_path = os.path.join(IMAGES_DIR, img_name)
        with open(img_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        # Save additional images if provided
        bedroom_img_name = None
        if bedroom_image and bedroom_image.filename:
            bedroom_ext = os.path.splitext(bedroom_image.filename)[1]
            bedroom_img_name = f"bedroom_{uuid.uuid4().hex}{bedroom_ext}"
            bedroom_img_path = os.path.join(IMAGES_DIR, bedroom_img_name)
            with open(bedroom_img_path, "wb") as buffer:
                shutil.copyfileobj(bedroom_image.file, buffer)

        kitchen_img_name = None
        if kitchen_image and kitchen_image.filename:
            kitchen_ext = os.path.splitext(kitchen_image.filename)[1]
            kitchen_img_name = f"kitchen_{uuid.uuid4().hex}{kitchen_ext}"
            kitchen_img_path = os.path.join(IMAGES_DIR, kitchen_img_name)
            with open(kitchen_img_path, "wb") as buffer:
                shutil.copyfileobj(kitchen_image.file, buffer)

        bathroom_img_name = None
        if bathroom_image and bathroom_image.filename:
            bathroom_ext = os.path.splitext(bathroom_image.filename)[1]
            bathroom_img_name = f"bathroom_{uuid.uuid4().hex}{bathroom_ext}"
            bathroom_img_path = os.path.join(IMAGES_DIR, bathroom_img_name)
            with open(bathroom_img_path, "wb") as buffer:
                shutil.copyfileobj(bathroom_image.file, buffer)

        # Save legal document
        doc_ext = os.path.splitext(legal_doc.filename)[1]
        doc_name = f"doc_{uuid.uuid4().hex}{doc_ext}"
        doc_path = os.path.join(DOCS_DIR, doc_name)
        with open(doc_path, "wb") as buffer:
            shutil.copyfileobj(legal_doc.file, buffer)

        # Add to Recommender System
        recommender_data = {
            "bedrooms": bedrooms,
            "bathrooms": bathrooms,
            "area_sqft": area_sqft,
            "zipcode": str(zipcode),
            "price": price,
            "landlord_phone": landlord_phone,
            "landlord_id": current_user.id,
            "house_type": house_type,
            "description": description,
            "legal_docs": f"/docs/{doc_name}",
            "image_url": f"http://127.0.0.1:8000/images/{img_name}",
            "bedroom_image": f"http://127.0.0.1:8000/images/{bedroom_img_name}" if bedroom_img_name else None,
            "kitchen_image": f"http://127.0.0.1:8000/images/{kitchen_img_name}" if kitchen_img_name else None,
            "bathroom_image": f"http://127.0.0.1:8000/images/{bathroom_img_name}" if bathroom_img_name else None,
        }
        house_id = add_house(recommender_data, img_path)
        if not house_id:
            raise HTTPException(status_code=500, detail="Failed to process house features")

        # Save to DB
        new_listing = models.Listing(
            house_id=house_id, 
            landlord_id=current_user.id,
            title=f"{bedrooms} Bed {house_type} in {zipcode}",
            description=description or f"Beautiful {house_type.lower()} with {bedrooms} bedrooms and {bathrooms} bathrooms.",
            price=price,
            zipcode=str(zipcode),
            house_type=house_type,
            image_url=f"http://127.0.0.1:8000/images/{img_name}",
            bedroom_image=f"http://127.0.0.1:8000/images/{bedroom_img_name}" if bedroom_img_name else None,
            kitchen_image=f"http://127.0.0.1:8000/images/{kitchen_img_name}" if kitchen_img_name else None,
            bathroom_image=f"http://127.0.0.1:8000/images/{bathroom_img_name}" if bathroom_img_name else None,
            legal_docs=f"/docs/{doc_name}",
            status="pending" if current_user.role != "admin" else "approved"
        )
        db.add(new_listing)
        db.commit()

        return {
            "house_id": house_id,
            "price": price,
            "zipcode": zipcode,
            "bedrooms": bedrooms,
            "bathrooms": bathrooms,
            "area_sqft": area_sqft,
            "house_type": house_type,
            "landlord_phone": landlord_phone,
            "legal_docs": f"/docs/{doc_name}",
            "image_url": f"http://127.0.0.1:8000/images/{img_name}",
            "bedroom_image": f"http://127.0.0.1:8000/images/{bedroom_img_name}" if bedroom_img_name else None,
            "kitchen_image": f"http://127.0.0.1:8000/images/{kitchen_img_name}" if kitchen_img_name else None,
            "bathroom_image": f"http://127.0.0.1:8000/images/{bathroom_img_name}" if bathroom_img_name else None,
            "score": None,
            "status": new_listing.status
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/listings/me", response_model=List[schemas.ListingResponse])
def get_my_listings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    listings = db.query(models.Listing).filter(models.Listing.landlord_id == current_user.id).all()
    return listings

@app.patch("/houses/{listing_id}/approve")
def approve_listing(
    listing_id: int, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    listing.status = "approved"
    db.commit()
    return {"message": "Listing approved successfully"}

@app.get("/admin/stats")
def get_admin_stats(db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    total_users = db.query(models.User).count()
    total_landlords = db.query(models.User).filter(models.User.role == "landlord").count()
    total_listings = db.query(models.Listing).count()
    pending_listings = db.query(models.Listing).filter(models.Listing.status == "pending").count()
    pending_verifications = db.query(models.User).filter(models.User.role == "landlord", models.User.verification_status == "pending").count()
    total_reports = db.query(models.Report).filter(models.Report.status == "pending").count()

    return {
        "total_users": total_users,
        "total_landlords": total_landlords,
        "total_listings": total_listings,
        "pending_listings": pending_listings,
        "pending_verifications": pending_verifications,
        "total_reports": total_reports
    }

@app.get("/admin/users")
def get_all_users(role: Optional[str] = None, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    query = db.query(models.User)
    if role:
        query = query.filter(models.User.role == role)
    return query.all()

@app.patch("/admin/users/{user_id}/status")
def update_user_status(user_id: int, is_active: bool, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user: raise HTTPException(status_code=404, detail="User not found")
    user.is_active = is_active
    db.commit()
    return {"message": f"User status updated to {'active' if is_active else 'inactive'}"}

@app.get("/admin/landlords/pending")
def get_pending_landlords(db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    return db.query(models.User).filter(models.User.role == "landlord", models.User.verification_status == "pending").all()

@app.patch("/admin/users/{user_id}/verify")
def verify_landlord(user_id: int, status: str, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    if status not in ["verified", "rejected"]: raise HTTPException(status_code=400, detail="Invalid status")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user: raise HTTPException(status_code=404, detail="User not found")
    user.verification_status = status
    db.commit()
    return {"message": f"Landlord verification status updated to {status}"}

@app.get("/admin/listings")
def get_admin_listings(status: Optional[str] = None, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    query = db.query(models.Listing)
    if status:
        query = query.filter(models.Listing.status == status)
    return query.all()

@app.patch("/admin/listings/{listing_id}/status")
def update_listing_status(listing_id: int, status: str, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    if status not in ["approved", "rejected", "pending"]: raise HTTPException(status_code=400, detail="Invalid status")
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing: raise HTTPException(status_code=404, detail="Listing not found")
    
    listing.status = status
    
    # Create notification for landlord
    notif = models.Notification(
        user_id=listing.landlord_id,
        title=f"Listing {status.capitalize()}",
        message=f"Your property listing '{listing.title}' has been {status} by the admin team."
    )
    db.add(notif)
    db.commit()
    return {"message": f"Listing status updated to {status}"}

@app.get("/admin/reports")
def get_reports(db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    return db.query(models.Report).all()

@app.get("/landlord/status")
def get_landlord_status(current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))):
    return {
        "verification_status": current_user.verification_status,
        "is_active": current_user.is_active
    }

@app.post("/inquiries", response_model=schemas.InquiryResponse)
def post_inquiry(inquiry: schemas.InquiryCreate, db: Session = Depends(get_db)):
    # Check if listing exists
    listing = db.query(models.Listing).filter(models.Listing.id == inquiry.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
        
    new_inquiry = models.Inquiry(
        listing_id=inquiry.listing_id,
        name=inquiry.name,
        email=inquiry.email,
        phone=inquiry.phone,
        message=inquiry.message
    )
    db.add(new_inquiry)
    db.commit()
    db.refresh(new_inquiry)
    return new_inquiry

@app.post("/houses/{house_id}/view")
def increment_view(house_id: int, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == house_id).first()
    if not listing: raise HTTPException(status_code=404, detail="Listing not found")
    listing.views = (listing.views or 0) + 1
    db.commit()
    return {"status": "success", "views": listing.views}

@app.get("/landlord/inquiries", response_model=List[schemas.InquiryResponse])
def get_landlord_inquiries(
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    inquiries = db.query(models.Inquiry).join(models.Listing).filter(models.Listing.landlord_id == current_user.id).all()
    
    # Manually add listing_title for the response
    results = []
    for inc in inquiries:
        res = schemas.InquiryResponse.from_orm(inc)
        res.listing_title = inc.listing.title
        results.append(res)
    return results

@app.post("/landlord/inquiries/{inquiry_id}/reply")
def reply_to_inquiry(
    inquiry_id: int,
    reply_data: schemas.InquiryReply,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    inquiry = db.query(models.Inquiry).join(models.Listing).filter(
        models.Inquiry.id == inquiry_id,
        models.Listing.landlord_id == current_user.id
    ).first()
    
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found or access denied")
        
    inquiry.reply = reply_data.reply
    inquiry.status = reply_data.status
    db.commit()
    return {"message": "Reply sent successfully"}

@app.get("/notifications", response_model=List[schemas.NotificationResponse])
def get_notifications(
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(authorize_roles(["landlord", "admin", "user"]))
):
    return db.query(models.Notification).filter(models.Notification.user_id == current_user.id).order_by(models.Notification.created_at.desc()).all()

@app.post("/notifications/{notif_id}/read")
def mark_notif_read(
    notif_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["landlord", "admin", "user"]))
):
    notif = db.query(models.Notification).filter(models.Notification.id == notif_id, models.Notification.user_id == current_user.id).first()
    if not notif: raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"message": "Marked as read"}

@app.get("/landlords")
def get_landlords(db: Session = Depends(get_db)):
    # Get users with role 'landlord' and count their listings
    landlords = db.query(models.User).filter(models.User.role == "landlord", models.User.verification_status == "verified").all()
    results = []
    for l in landlords:
        count = db.query(models.Listing).filter(models.Listing.landlord_id == l.id, models.Listing.status == "approved").count()
        if count > 0: # Only show landlords with listings
            results.append({
                "id": l.id,
                "first_name": l.first_name,
                "last_name": l.last_name,
                "email": l.email,
                "listing_count": count
            })
    return results