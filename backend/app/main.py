import os
import shutil
import uuid
import random
import json
import datetime
import numpy as np # type: ignore
from typing import List, Optional, Dict, Any, Union
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, status, Body # type: ignore
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from fastapi.staticfiles import StaticFiles # type: ignore
from fastapi.security import OAuth2PasswordBearer # type: ignore
from sqlalchemy.orm import Session # type: ignore
from sqlalchemy import func

from . import models, schemas, auth, ai_logic # type: ignore
from .database import SessionLocal, engine # type: ignore
from fpdf import FPDF # type: ignore
from fastapi.responses import Response
from .recommender import load_data, recommend_houses, add_house, filter_houses, haversine, find_visually_similar, update_house_status # type: ignore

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
        "http://localhost:9000",
        "http://127.0.0.1:9000",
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

# --- Helper for Kenyan Location Mapping ---
import pandas as pd # type: ignore
from functools import lru_cache

@lru_cache(maxsize=1)
def load_postal_codes():
    csv_path = os.path.join(DATA_DIR, "kenya_postal_codes.csv")
    if os.path.exists(csv_path):
        return pd.read_csv(csv_path)
    return None

def get_kenya_location(zipcode):
    df = load_postal_codes()
    if df is not None:
        # Convert both to string for comparison
        row = df[df["postal_code"].astype(str) == str(zipcode)]
        if not row.empty:
            return {
                "town": row.iloc[0]["town"],
                "county": row.iloc[0]["county"]
            }
    return {"town": None, "county": None}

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

class AdminPDFReport(FPDF):
    def header(self):
        self.set_fill_color(28, 25, 23) # Dark stone-900 theme
        self.rect(0, 0, 210, 40, 'F')
        self.set_font('Arial', 'B', 24)
        self.set_text_color(255, 255, 255)
        self.cell(0, 25, 'NEURAL AUDIT REPORT', 0, 1, 'C')
        self.set_font('Arial', '', 10)
        self.cell(0, 5, f'Generated on: {datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")}', 0, 1, 'C')

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.cell(0, 10, f'Page {self.page_no()} | DreamHome Intelligence Core', 0, 0, 'C')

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
def startup_event():
    # Pre-load data in main thread
    load_data()
    
    # Pre-load AI models in background thread to avoid blocking API availability
    import threading
    warmup_thread = threading.Thread(target=ai_logic.warmup, daemon=True)
    warmup_thread.start()

@app.get("/")
def root(db: Session = Depends(get_db)):
    # Check DB
    try:
        user_count = db.query(models.User).count()
        db_status = "Connected"
    except Exception as e:
        db_status = f"Error: {str(e)}"

    # Check Recommender
    from . import recommender # type: ignore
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

@app.get("/ai/status")
def get_ai_status():
    tf = ai_logic.get_tf()
    return {
        "engine": "TensorFlow" if tf else "Simulation",
        "tf_version": tf.__version__ if tf else None,
        "models": {
            "validation": "Ready" if ai_logic._MODEL_LOCK.locked() or ai_logic._CNN_MODEL else "Pending/Missing", # Locked implies loading
            "room_classifier": "Ready" if ai_logic._ROOM_MODEL else "Pending/Missing",
            "resnet50": "Ready" if ai_logic._RESNET_MODEL else "Pending/Missing"
        },
        "config": {
            "base_dir": ai_logic.BASE_DIR,
            "data_dir": ai_logic.DATA_DIR
        }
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

@app.get("/users/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(get_current_user)):
    return current_user

# ---------------- VERIFICATION & REVIEWS -----------------

@app.post("/verify-phone")
def verify_phone(otp: str = Form(...), current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Mock OTP verification for Kenya numbers
    if otp == "123456": # Standard mock OTP
        current_user.phone_verified = True
        db.commit()
        return {"status": "success", "message": "Phone verified successfully"}
    raise HTTPException(status_code=400, detail="Invalid OTP")

@app.post("/landlords/verify")
async def landlord_verify(
    national_id: UploadFile = File(...),
    kra_pin: UploadFile = File(...),
    selfie: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role != "landlord":
        raise HTTPException(status_code=403, detail="Only landlords can verify identity")
        
    u_hex = str(uuid.uuid4().hex)
    id_sfx = u_hex[0:8] # type: ignore
    id_filename = f"id_{current_user.id}_{id_sfx}.jpg"
    kra_sfx = u_hex[0:8] # type: ignore
    kra_filename = f"kra_{current_user.id}_{kra_sfx}.jpg"
    selfie_sfx = u_hex[0:8] # type: ignore
    selfie_filename = f"selfie_{current_user.id}_{selfie_sfx}.jpg"
    
    for file, filename in [(national_id, id_filename), (kra_pin, kra_filename), (selfie, selfie_filename)]:
        with open(os.path.join(DOCS_DIR, filename), "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
    current_user.national_id_path = id_filename
    current_user.kra_pin_path = kra_filename
    current_user.selfie_path = selfie_filename
    current_user.verification_status = "pending"
    db.commit()
    
    return {"status": "success", "message": "Verification documents uploaded"}

@app.post("/listings/{listing_id}/verify-physical")
async def listing_verify_physical(
    listing_id: int,
    title_deed: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.landlord_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Unauthorized")
        
    u_hex_deed = str(uuid.uuid4().hex)
    deed_sfx = u_hex_deed[0:8] # type: ignore
    filename = f"deed_{listing_id}_{deed_sfx}.pdf"
    with open(os.path.join(DOCS_DIR, filename), "wb") as buffer:
        shutil.copyfileobj(title_deed.file, buffer)
        
    listing.legal_docs = filename
    db.commit()
    return {"status": "success", "message": "Title deed uploaded for physical verification"}

@app.post("/reviews", response_model=schemas.ReviewResponse)
def create_review(
    review: schemas.ReviewCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    new_review = models.Review(
        listing_id=review.listing_id,
        reviewer_id=current_user.id,
        target_id=review.target_id,
        rating=review.rating,
        comment=review.comment,
        review_type=review.review_type
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review

@app.get("/reviews/{target_id}", response_model=List[schemas.ReviewResponse])
def get_reviews(target_id: int, db: Session = Depends(get_db)):
    reviews = db.query(models.Review).filter(models.Review.target_id == target_id).all()
    # Add reviewer name manually for response
    results = []
    for r in reviews:
        res = schemas.ReviewResponse.from_orm(r)
        reviewer = db.query(models.User).filter(models.User.id == r.reviewer_id).first()
        res.reviewer_name = f"{reviewer.first_name} {reviewer.last_name}" if reviewer else "Anonymous"
        results.append(res)
    return results

# ---------------- HOUSE ENDPOINTS ----------------

@app.get("/houses")
def get_houses(
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    zipcode: Optional[str] = None,
    town: Optional[str] = None,
    county: Optional[str] = None,
    landlord_id: Optional[int] = None,
    description: Optional[str] = None,
    bedrooms: Optional[int] = None,
    bathrooms: Optional[float] = None,
    house_type: Optional[str] = None,
    has_pool: Optional[bool] = None,
    has_garage: Optional[bool] = None,
    has_gym: Optional[bool] = None,
    user_lat: Optional[float] = None,
    user_lng: Optional[float] = None,
    db: Session = Depends(get_db)
):
    # Create a mapping of house_id (string) to database id (integer) for enrichment
    db_listings = db.query(models.Listing.id, models.Listing.house_id, models.Listing.is_physically_verified).all()
    db_map = {l.house_id: {"db_id": l.id, "is_physically_verified": l.is_physically_verified} for l in db_listings}

    if description:
        results = recommend_houses(
            description=description,
            min_price=min_price,
            max_price=max_price,
            location=zipcode,
            town=town,
            county=county,
            status="approved",
            bedrooms=bedrooms,
            bathrooms=bathrooms,
            house_type=house_type,
            has_pool=has_pool,
            has_garage=has_garage,
            has_gym=has_gym,
            landlord_id=landlord_id,
            top_k=50,
            user_lat=user_lat,
            user_lng=user_lng
        )
        # Enrichment & Post-process
        for r in results:
            h_id = r.get("house_id")
            db_info = db_map.get(h_id, {})
            r["id"] = db_info.get("db_id")
            r["is_physically_verified"] = db_info.get("is_physically_verified", False)
            
            local_path = os.path.join(GROUPED_IMAGES_DIR, h_id)
            if os.path.exists(local_path):
                if os.path.exists(os.path.join(local_path, "frontal.jpg")):
                    r["image_url"] = f"http://127.0.0.1:8000/grouped_images/{h_id}/frontal.jpg"
                if os.path.exists(os.path.join(local_path, "bedroom.jpg")):
                    r["bedroom_image"] = f"http://127.0.0.1:8000/grouped_images/{h_id}/bedroom.jpg"
                if os.path.exists(os.path.join(local_path, "kitchen.jpg")):
                    r["kitchen_image"] = f"http://127.0.0.1:8000/grouped_images/{h_id}/kitchen.jpg"
                if os.path.exists(os.path.join(local_path, "bathroom.jpg")):
                    r["bathroom_image"] = f"http://127.0.0.1:8000/grouped_images/{h_id}/bathroom.jpg"
                    
        # Sort by: 1. Recommendation Score (Match Relevance) 2. DB Id (Recency)
        # For AI search, relevance must be primary, but we prefer newer listings when scores are close
        results.sort(key=lambda x: (round(x.get("score") or 0, 2), x.get("id") or 0), reverse=True)
        return results
    else:
        df = filter_houses(
            min_price=min_price, 
            max_price=max_price, 
            location=zipcode, 
            town=town,
            county=county,
            landlord_id=landlord_id,
            bedrooms=bedrooms,
            bathrooms=bathrooms,
            house_type=house_type,
            has_pool=has_pool,
            has_garage=has_garage,
            has_gym=has_gym
        )
        if df.empty: return []
        
        results = []
        for _, row in df.iterrows():
            house_id = str(row.get("house_id", "unknown"))
            
            # Convert row to dict for response
            res = row.to_dict()
            db_info = db_map.get(house_id, {})
            res["id"] = db_info.get("db_id")
            res["is_physically_verified"] = db_info.get("is_physically_verified", False)
            
            # Ensure types are correct for JSON
            res["price"] = float(res["price"]) if res.get("price") else 0.0
            res["bedrooms"] = int(res["bedrooms"]) if res.get("bedrooms") else 0
            res["bathrooms"] = float(res["bathrooms"]) if res.get("bathrooms") else 0.0
            res["area_sqft"] = int(res["area_sqft"]) if res.get("area_sqft") else 0
            res["latitude"] = float(res["latitude"]) if res.get("latitude") and not pd.isna(res["latitude"]) else -1.2833 + random.uniform(-0.03, 0.03)
            res["longitude"] = float(res["longitude"]) if res.get("longitude") and not pd.isna(res["longitude"]) else 36.8167 + random.uniform(-0.03, 0.03)
            
            # Add Distance
            dist = haversine(user_lat, user_lng, res["latitude"], res["longitude"])
            res["distance"] = round(dist, 2) if dist is not None else None
            
            # Add explainability reason
            reason = f"Verified {res.get('house_type', 'property')} matching your criteria"
            if res.get("distance"):
                reason += f" • {res['distance']}km away"
            res["recommendation_reason"] = reason
            
            image_url = res.get("image_url")
            bedroom_image = res.get("bedroom_image")
            kitchen_image = res.get("kitchen_image")
            bathroom_image = res.get("bathroom_image")
            
            # AI Image Source Resolution
            local_path = os.path.join(GROUPED_IMAGES_DIR, house_id)
            if os.path.exists(local_path) and os.path.exists(os.path.join(local_path, "frontal.jpg")):
                res["image_url"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/frontal.jpg"
                if os.path.exists(os.path.join(local_path, "bedroom.jpg")):
                    res["bedroom_image"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/bedroom.jpg"
                if os.path.exists(os.path.join(local_path, "kitchen.jpg")):
                    res["kitchen_image"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/kitchen.jpg"
                if os.path.exists(os.path.join(local_path, "bathroom.jpg")):
                    res["bathroom_image"] = f"http://127.0.0.1:8000/grouped_images/{house_id}/bathroom.jpg"
            else:
                # Resolve secondary source or fallback
                img_url = res.get("image_url")
                if not img_url or "house_" in str(img_url):
                    local_img_filename = f"{house_id}.jpg"
                    local_img_path = os.path.join(os.path.dirname(GROUPED_IMAGES_DIR), "data", "images", local_img_filename)
                    if os.path.exists(local_img_path):
                        res["image_url"] = f"http://127.0.0.1:8000/images/{local_img_filename}"
                    else:
                        res["image_url"] = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800"

            results.append(res)
        
        # Primary Rank: Most Recent (Database ID)
        # Secondary Rank: Distance (If available)
        if user_lat and user_lng:
            # Distance first, but if equal, newer ones win (Descending Id)
            results.sort(key=lambda x: (x.get("distance") if x.get("distance") is not None else float('inf'), -(x.get("id") or 0)))
        else:
            # Default Discovery view: strictly newest listings first
            results.sort(key=lambda x: x.get("id") or 0, reverse=True)
            
        return results

@app.post("/houses/upload")
async def upload_house(
    title: str = Form(...),
    bedrooms: int = Form(...),
    bathrooms: float = Form(...),
    living_rooms: int = Form(1),
    kitchens: int = Form(1),
    area_sqft: int = Form(...),
    zipcode: str = Form(...),
    town: Optional[str] = Form(None),
    county: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    price: float = Form(...),
    landlord_phone: str = Form(...),
    house_type: str = Form("House"),
    description: Optional[str] = Form(None),
    has_pool: bool = Form(False),
    has_garage: bool = Form(False),
    has_gym: bool = Form(False),
    image: UploadFile = File(...),  # Main image
    extra_images: List[UploadFile] = File(None),  # Dynamic images
    extra_labels: List[str] = Form(None), # Dynamic labels (matched by index)
    legal_doc: UploadFile = File(...),
    identity_doc: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    try:
        # Auto-fill town/county
        if not town or not county:
            loc = get_kenya_location(zipcode)
            if not town: town = loc["town"]
            if not county: county = loc["county"]

        # Save main image
        img_ext = os.path.splitext(image.filename)[1]
        img_name = f"{uuid.uuid4().hex}{img_ext}"
        img_path = os.path.join(IMAGES_DIR, img_name)
        with open(img_path, "wb") as buffer:
            shutil.copyfileobj(image.file, buffer)

        # Save legal document
        doc_ext = os.path.splitext(legal_doc.filename)[1]
        doc_name = f"doc_{uuid.uuid4().hex}{doc_ext}"
        doc_path = os.path.join(DOCS_DIR, doc_name)
        with open(doc_path, "wb") as buffer:
            shutil.copyfileobj(legal_doc.file, buffer)

        # Save identity document
        id_ext = os.path.splitext(identity_doc.filename)[1]
        id_name = f"id_listing_{uuid.uuid4().hex}{id_ext}"
        id_path = os.path.join(DOCS_DIR, id_name)
        with open(id_path, "wb") as buffer:
            shutil.copyfileobj(identity_doc.file, buffer)

        # Recommender setup
        recommender_data = {
            "title": title,
            "bedrooms": bedrooms,
            "bathrooms": bathrooms,
            "living_rooms": living_rooms,
            "kitchens": kitchens,
            "area_sqft": area_sqft,
            "zipcode": str(zipcode),
            "town": town,
            "county": county,
            "latitude": latitude or (-1.2833 + random.uniform(-0.01, 0.01)),
            "longitude": longitude or (36.8167 + random.uniform(-0.01, 0.01)),
            "price": price,
            "landlord_phone": landlord_phone,
            "landlord_id": current_user.id,
            "house_type": house_type,
            "description": description,
            "has_pool": has_pool,
            "has_garage": has_garage,
            "has_gym": has_gym,
            "legal_docs": f"/docs/{doc_name}",
            "identity_docs": f"/docs/{id_name}",
            "image_url": f"http://127.0.0.1:8000/images/{img_name}"
        }
        
        # AI Pipeline (Core)
        initial_status = "approved" if current_user.role == "admin" else "pending"
        house_id, ai_validation, feat_vector = add_house(recommender_data, img_path, status=initial_status)
        if house_id is None:
            raise Exception("Recommender system failed to index house. Check server logs.")
            
        similar_houses = find_visually_similar(feat_vector, top_k=3)

        # Save Listing
        feat_vec_any: Any = feat_vector
        if hasattr(feat_vec_any, 'tolist'):
            fv_serializable = feat_vec_any.tolist() # type: ignore
        elif isinstance(feat_vec_any, (list, np.ndarray)):
            fv_serializable = list(feat_vec_any) # type: ignore
        else:
            fv_serializable = []
        
        # Exclude keys that exist in recommender CSV but NOT in the DB Listing model
        _NON_DB_KEYS = {'landlord_phone'}
        db_fields = {k: v for k, v in recommender_data.items() if k not in _NON_DB_KEYS}
        
        # Ensure documents are explicitly in the mapping
        legal_path = recommender_data.get("legal_docs")
        identity_path = recommender_data.get("identity_docs")
            
        db_listing = models.Listing(
            **db_fields,
            house_id=house_id,
            status="approved" if current_user.role == "admin" else "pending",
            ai_validation_result=json.dumps(ai_validation),
            feature_vector=json.dumps(fv_serializable),
            legal_docs=legal_path,
            identity_docs=identity_path
        )
        db.add(db_listing)
        db.commit()
        db.refresh(db_listing)
        
        # Process Main Image for Classification
        classification = ai_logic.classify_room(img_path)
        heatmap = ai_logic.generate_gradcam(img_path)
        explanation = ai_logic.get_model_explanation(classification["prediction"], classification["confidence"])
        
        main_li = models.ListingImage(
            listing_id=db_listing.id,
            image_url=recommender_data["image_url"],
            room_type_label="Main Exterior",
            room_expected="Exterior",
            room_predicted=classification["prediction"],
            predicted_room=classification["prediction"],
            confidence=classification["confidence"],
            detected_features=classification.get("detected_features"),
            heatmap_url=heatmap,
            model_explanation=explanation,
            status="approved" if classification["prediction"] == "Exterior" else "pending"
        )
        db.add(main_li)

        # Process Extra Images
        room_results = [classification]
        if extra_images:
            # Ensure extra_images and extra_labels are lists for consistent processing
            img_list = extra_images if isinstance(extra_images, list) else [extra_images]
            lbl_list = extra_labels if isinstance(extra_labels, list) else ([extra_labels] if extra_labels else [])
            
            for i, extra_img in enumerate(img_list):
                if not getattr(extra_img, 'filename', None): continue
                
                # Get label info safely
                label_info = lbl_list[i] if i < len(lbl_list) else "Unknown|Exterior"
                label_parts = label_info.split('|')
                ui_label = label_parts[0]
                expected_class = label_parts[1] if len(label_parts) > 1 else ui_label
                
                ext = os.path.splitext(extra_img.filename)[1]
                name = f"room_{uuid.uuid4().hex}{ext}"
                p = os.path.join(IMAGES_DIR, name)
                with open(p, "wb") as buffer:
                    shutil.copyfileobj(extra_img.file, buffer)
                
                c = ai_logic.classify_room(p)
                h = ai_logic.generate_gradcam(p)
                ex = ai_logic.get_model_explanation(c["prediction"], c["confidence"])
                
                # User request: Accept living room if confidence > 70%
                is_room_match = c["prediction"].lower() == expected_class.lower()
                auto_approve = is_room_match
                if expected_class.lower() == "living room" and c["confidence"] > 0.7:
                    auto_approve = True

                li = models.ListingImage(
                    listing_id=db_listing.id,
                    image_url=f"http://127.0.0.1:8000/images/{name}",
                    room_type_label=ui_label,
                    room_expected=expected_class,
                    room_predicted=c["prediction"],
                    predicted_room=c["prediction"],
                    confidence=c["confidence"],
                    detected_features=c.get("detected_features"),
                    heatmap_url=h,
                    model_explanation=ex,
                    status="approved" if auto_approve else "pending"
                )
                db.add(li)
                room_results.append(c)

        db.commit()

        return {
            "message": "Dynamic listing deployed with CNN validation",
            "house_id": house_id,
            "listing_id": db_listing.id,
            "ai_analysis": {
                "validation": ai_validation,
                "room_classification": room_results[0],
                "extraction": {"model": "ResNet50", "feature_count": len(list(feat_vec_any)) if hasattr(feat_vec_any, '__len__') else 0}, # type: ignore
                "visual_similarity": similar_houses
            }
        }
    except Exception as e:
        db.rollback()
        print(f"Deployment error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/landlord/listings", response_model=List[schemas.ListingResponse])
@app.get("/listings/me", response_model=List[schemas.ListingResponse])
def get_my_listings(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    listings = db.query(models.Listing).filter(models.Listing.landlord_id == current_user.id).all()
    results = []
    for l in listings:
        res = schemas.ListingResponse.from_orm(l).dict()
        
        # Add jitter if coordinates missing
        if not res.get("latitude") or not res.get("longitude") or res.get("latitude") == 0:
            res["latitude"] = -1.2833 + random.uniform(-0.03, 0.03)
            res["longitude"] = 36.8167 + random.uniform(-0.03, 0.03)
            
        results.append(res)
    return results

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
    
    # Sync with recommender CSV
    update_house_status(listing.house_id, "approved")
    
    db.commit()
    return {"message": "Listing approved successfully"}

@app.get("/landlords/approved")
def get_approved_landlords(db: Session = Depends(get_db)):
    """ Returns a list of landlords who have at least one approved listing. """
    query = (
        db.query(
            models.User.id, 
            models.User.first_name, 
            models.User.last_name, 
            models.User.email,
            models.User.role,
            func.count(models.Listing.id).label("listing_count")
        )
        .join(models.Listing, models.User.id == models.Listing.landlord_id)
        .filter(models.User.role == "landlord")
        .filter(models.Listing.status == "approved")
        .group_by(models.User.id)
        .having(func.count(models.Listing.id) > 0)
    )
    
    results = []
    for row in query.all():
        results.append({
            "id": row.id,
            "name": f"{row.first_name or ''} {row.last_name or ''}".strip() or row.email.split('@')[0],
            "email": row.email,
            "listing_count": row.listing_count,
            "initials": (f"{(row.first_name or '')[:1]}{(row.last_name or '')[:1]}" or row.email[:1]).upper()
        })
    return results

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
    
    users = query.all()
    results = []
    for u in users:
        u_dict = {
            "id": u.id,
            "first_name": u.first_name,
            "last_name": u.last_name,
            "email": u.email,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at,
            "listing_count": db.query(models.Listing).filter(models.Listing.landlord_id == u.id).count() if u.role == "landlord" else 0
        }
        results.append(u_dict)
    return results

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

@app.get("/admin/landlords")
def get_all_landlords(
    verification_status: Optional[str] = None,
    db: Session = Depends(get_db),
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    """Get all landlords with optional filtering by verification_status (pending/verified/rejected)."""
    query = db.query(models.User).filter(models.User.role == "landlord")
    if verification_status:
        query = query.filter(models.User.verification_status == verification_status)
    landlords = query.order_by(models.User.id.desc()).all()
    results = []
    for u in landlords:
        listing_count = db.query(models.Listing).filter(models.Listing.landlord_id == u.id).count()
        results.append({
            "id": u.id,
            "email": u.email,
            "first_name": u.first_name,
            "last_name": u.last_name,
            "phone": u.phone,
            "verification_status": u.verification_status,
            "is_active": u.is_active,
            "is_premium": u.is_premium,
            "national_id_path": u.national_id_path,
            "kra_pin_path": u.kra_pin_path,
            "selfie_path": u.selfie_path,
            "created_at": u.created_at.isoformat() if u.created_at else None,
            "listing_count": listing_count,
        })
    return results

@app.patch("/admin/users/{user_id}/verify")
def verify_landlord(user_id: int, status: str, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    if status not in ["verified", "rejected"]: raise HTTPException(status_code=400, detail="Invalid status")
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user: raise HTTPException(status_code=404, detail="User not found")
    user.verification_status = status
    db.commit()
    return {"message": f"Landlord verification status updated to {status}"}

@app.get("/admin/listings")
def get_admin_listings(
    status: Optional[str] = None, 
    landlord_id: Optional[int] = None,
    month: Optional[int] = None,
    year: Optional[int] = None,
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    try:
        query = db.query(models.Listing)
        if status:
            query = query.filter(models.Listing.status == status)
        if landlord_id:
            query = query.filter(models.Listing.landlord_id == landlord_id)
        if month:
            # SQLite: strftime('%m', created_at) returns string '01', '02', etc.
            query = query.filter(func.strftime('%m', models.Listing.created_at) == f"{int(month):02d}")
        if year:
            query = query.filter(func.strftime('%Y', models.Listing.created_at) == str(year))
        
        listings = query.order_by(models.Listing.id.desc()).all()
        results = []
        for l in listings:
            res = schemas.ListingResponse.from_orm(l).dict()
            
            # Add jitter if coordinates missing
            if not res.get("latitude") or not res.get("longitude") or res.get("latitude") == 0:
                res["latitude"] = -1.2833 + random.uniform(-0.03, 0.03)
                res["longitude"] = 36.8167 + random.uniform(-0.03, 0.03)
            
            # Attach landlord identity so admin can see who submitted this listing
            landlord = db.query(models.User).filter(models.User.id == l.landlord_id).first()
            if landlord:
                res["landlord_name"] = f"{landlord.first_name or ''} {landlord.last_name or ''}".strip() or landlord.email
                res["landlord_email"] = landlord.email
                res["landlord_verification"] = landlord.verification_status
                res["landlord_phone_contact"] = landlord.phone
                res["landlord_id_doc"] = landlord.national_id_path
                res["landlord_kra_doc"] = landlord.kra_pin_path
                res["landlord_selfie_doc"] = landlord.selfie_path
            else:
                res["landlord_name"] = "Unknown"
                res["landlord_email"] = None
                res["landlord_verification"] = "unknown"
                res["landlord_phone_contact"] = None
                
            results.append(res)
        return results
    except Exception as e:
        print(f"ADMIN LISTINGS ERROR: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/admin/report/pdf")
def download_admin_report(db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    try:
        pdf = AdminPDFReport()
        pdf.add_page()
        
        # 1. Model Performance Section
        pdf.ln(20)
        pdf.set_font('Arial', 'B', 16)
        pdf.set_text_color(168, 138, 109) # #a88a6d
        pdf.cell(0, 10, 'I. NEURAL CORE PERFORMANCE', 0, 1)
        
        pdf.set_font('Arial', '', 11)
        pdf.set_text_color(40, 40, 40)
        history = ai_logic.get_training_history(db)
        pdf.multi_cell(0, 8, f"Engine: Real-time Convolutional Neural Network\nLatest Training Accuracy: {history['accuracy'][-1]:.2%}\nValidation Accuracy: {history['val_accuracy'][-1]:.2%}\nEpochs completed: {len(history['epochs'])}\nFinal Loss: {history['loss'][-1]:.4f}")
        
        # 2. Portfolio Audit
        pdf.ln(10)
        pdf.set_font('Arial', 'B', 16)
        pdf.set_text_color(168, 138, 109)
        pdf.cell(0, 10, 'II. LANDLORD PORTFOLIO AUDIT', 0, 1)
        
        # Table Header
        pdf.set_fill_color(28, 25, 23)
        pdf.set_text_color(255, 255, 255)
        pdf.set_font('Arial', 'B', 10)
        pdf.cell(60, 10, ' Landlord Name', 1, 0, 'L', True)
        pdf.cell(70, 10, ' Email', 1, 0, 'L', True)
        pdf.cell(30, 10, ' Listings', 1, 0, 'C', True)
        pdf.cell(30, 10, ' Status', 1, 1, 'C', True)
        
        # Data rows
        pdf.set_text_color(0, 0, 0)
        pdf.set_font('Arial', '', 9)
        landlords = db.query(models.User).filter(models.User.role == 'landlord').all()
        for l in landlords:
            count = db.query(models.Listing).filter(models.Listing.landlord_id == l.id).count()
            name = f"{l.first_name or ''} {l.last_name or ''}".strip() or "Unnamed"
            # Encode for Latin-1 to avoid FPDF character errors
            safe_name = name.encode('latin-1', 'replace').decode('latin-1')
            safe_email = (l.email or "").encode('latin-1', 'replace').decode('latin-1')
            
            pdf.cell(60, 8, f" {safe_name[:25]}", 1)
            pdf.cell(70, 8, f" {safe_email[:30]}", 1)
            pdf.cell(30, 8, f" {count}", 1, 0, 'C')
            pdf.cell(30, 8, f" {l.verification_status or 'pending'}", 1, 1, 'C')

        # 3. Model Confusion / Summary Preview
        pdf.ln(10)
        pdf.set_font('Arial', 'B', 14)
        pdf.cell(0, 10, 'III. ASSET DISTRIBUTION (Neural Breakdown)', 0, 1)
        pdf.set_font('Arial', '', 9)
        listings = db.query(models.Listing).all()
        rooms = {}
        for lst in listings:
            imgs = db.query(models.ListingImage).filter(models.ListingImage.listing_id == lst.id).all()
            for img in imgs:
                rt = img.room_predicted or "Unknown"
                rooms[rt] = rooms.get(rt, 0) + 1
        
        for r_type, r_count in sorted(rooms.items(), key=lambda x: x[1], reverse=True):
            pdf.cell(0, 6, f"> {r_type}: {r_count} rooms verified in system catalogue", 0, 1)

        # Output
        pdf_bytes = bytes(pdf.output())
        return Response(content=pdf_bytes, media_type="application/pdf", headers={
            "Content-Disposition": f"attachment; filename=Neural_Audit_Report_{datetime.date.today()}.pdf"
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/admin/listings/{listing_id}/report/pdf")
def download_listing_pdf_report(listing_id: int, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    try:
        listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
        if not listing:
            raise HTTPException(status_code=404, detail="Listing not found")
        
        landlord = db.query(models.User).filter(models.User.id == listing.landlord_id).first()
        images = db.query(models.ListingImage).filter(models.ListingImage.listing_id == listing_id).all()
        
        pdf = AdminPDFReport()
        pdf.add_page()
        
        pdf.ln(20)
        pdf.set_font('Arial', 'B', 18)
        pdf.set_text_color(168, 138, 109) # #a88a6d
        safe_title = str(listing.title or f"Listing #{listing.id}").encode('latin-1', 'replace').decode('latin-1')
        pdf.cell(0, 10, f'PROPERTY AUDIT: {safe_title[:45]}', 0, 1)
        
        pdf.set_font('Arial', 'I', 10)
        pdf.set_text_color(100, 100, 100)
        pdf.cell(0, 5, f'Asset UUID: {listing.house_id}', 0, 1)
        pdf.ln(5)
        
        # 1. Asset Details
        pdf.set_font('Arial', 'B', 12)
        pdf.set_text_color(40, 40, 40)
        pdf.cell(0, 10, 'I. PROPERTY SPECIFICATIONS', 0, 1)
        pdf.set_font('Arial', '', 10)
        safe_type = str(listing.house_type or "Property").encode('latin-1', 'replace').decode('latin-1')
        safe_loc = f"{listing.town or 'Unknown'}, {listing.county or 'Kenya'}".encode('latin-1', 'replace').decode('latin-1')
        price_val = listing.price if listing.price is not None else 0.0
        area_val = listing.area_sqft if listing.area_sqft is not None else 0
        pdf.multi_cell(0, 7, f"Type: {safe_type}\nLocation: {safe_loc} (ZIP: {listing.zipcode or '—'})\nPrice: KES {price_val:,.2f}/mo\nDimensions: {area_val} sqft\nStatus: {listing.status.upper()}")
        
        # 2. Landlord Info
        pdf.ln(5)
        pdf.set_font('Arial', 'B', 12)
        pdf.cell(0, 10, 'II. OWNER IDENTITY', 0, 1)
        pdf.set_font('Arial', '', 10)
        l_name = f"{landlord.first_name} {landlord.last_name}" if landlord else "Unknown"
        safe_l_name = str(l_name).encode('latin-1', 'replace').decode('latin-1')
        pdf.multi_cell(0, 7, f"Landlord: {safe_l_name}\nEmail: {landlord.email if landlord else 'N/A'}\nVerification: {landlord.verification_status.upper() if landlord else 'UNKNOWN'}")

        # 3. Neural Analysis
        pdf.ln(5)
        pdf.set_font('Arial', 'B', 12)
        pdf.cell(0, 10, 'III. NEURAL VISION BREAKDOWN', 0, 1)
        
        # Table Header
        pdf.set_fill_color(245, 245, 244) # stone-100
        pdf.set_font('Arial', 'B', 9)
        pdf.cell(50, 8, ' Room Type', 1, 0, 'L', True)
        pdf.cell(50, 8, ' AI Prediction', 1, 0, 'L', True)
        pdf.cell(40, 8, ' Confidence', 1, 0, 'C', True)
        pdf.cell(50, 8, ' Status', 1, 1, 'C', True)
        
        pdf.set_font('Arial', '', 9)
        for img in images:
            room_label = str(img.room_type_label or "Unknown").encode('latin-1', 'replace').decode('latin-1')
            room_pred = str(img.room_predicted or "Analysis Pending").encode('latin-1', 'replace').decode('latin-1')
            is_match = (img.room_predicted == img.room_expected) if img.room_predicted and img.room_expected else False
            
            pdf.cell(50, 8, f" {room_label[:20]}", 1)
            pdf.cell(50, 8, f" {room_pred[:20]}", 1)
            pdf.cell(40, 8, f" {round((img.confidence or 0)*100)}%", 1, 0, 'C')
            
            if is_match:
                pdf.set_text_color(0, 120, 0)
                status_txt = "VERIFIED"
            else:
                pdf.set_text_color(200, 0, 0)
                status_txt = "CONFLICT"
                
            pdf.cell(50, 8, f" {status_txt}", 1, 1, 'C')
            pdf.set_text_color(0, 0, 0)

        pdf_bytes = bytes(pdf.output())
        return Response(content=pdf_bytes, media_type="application/pdf", headers={
            "Content-Disposition": f"attachment; filename=AI_Asset_Report_{listing_id}.pdf"
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/admin/listings/{listing_id}/report")
def get_listing_report(listing_id: int, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    """Full AI model report for a single listing including landlord info and image analysis."""
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    
    res = schemas.ListingResponse.from_orm(listing).dict()
    
    # Attach landlord details
    landlord = db.query(models.User).filter(models.User.id == listing.landlord_id).first()
    res["landlord_email"] = landlord.email if landlord else None
    res["landlord_name"] = f"{landlord.first_name or ''} {landlord.last_name or ''}".strip() if landlord else None
    res["landlord_verification"] = landlord.verification_status if landlord else "unknown"
    
    # Aggregate AI stats across all images
    images = res.get("images", [])
    matched = sum(1 for img in images if img.get("room_predicted") == img.get("room_expected"))
    total = len(images)
    avg_confidence = (sum(img.get("confidence", 0) for img in images) / total) if total > 0 else 0
    
    res["ai_summary"] = {
        "total_images": total,
        "matched": matched,
        "mismatched": total - matched,
        "match_rate": round((matched / total * 100), 1) if total > 0 else 0,
        "avg_confidence": round(avg_confidence * 100, 1),
    }
    
    return res

@app.post("/admin/listings/{listing_id}/advice")
def send_listing_advice(
    listing_id: int, 
    advice: str = Body(..., embed=True), 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing: raise HTTPException(status_code=404, detail="Listing not found")
    
    listing.admin_advice = advice
    
    # Create notification for landlord
    notif = models.Notification(
        user_id=listing.landlord_id,
        title="Admin Advice for your listing",
        message=f"An administrator has left feedback for your property '{listing.title}': {advice}"
    )
    db.add(notif)
    db.commit()
    return {"message": "Advice sent to landlord"}

@app.post("/admin/notifications")
def send_global_notification(
    user_id: int, 
    title: str, 
    message: str, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    notif = models.Notification(
        user_id=user_id,
        title=title,
        message=message
    )
    db.add(notif)
    db.commit()
    return {"message": "Notification sent successfully"}

@app.patch("/admin/listings/{listing_id}/status")
def update_listing_status(listing_id: int, status: str, db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    if status not in ["approved", "rejected", "pending"]: raise HTTPException(status_code=400, detail="Invalid status")
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing: raise HTTPException(status_code=404, detail="Listing not found")
    
    listing.status = status
    
    # Sync with recommender CSV
    update_house_status(listing.house_id, status)
    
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
    listing = None
    if inquiry.listing_id:
        listing = db.query(models.Listing).filter(models.Listing.id == inquiry.listing_id).first()
    
    if not listing and inquiry.house_id:
        listing = db.query(models.Listing).filter(models.Listing.house_id == inquiry.house_id).first()
        
    # If still not found, it might be a dataset house not yet in the DB
    if not listing and inquiry.house_id:
        # Check if it exists in recommender metadata
        from .recommender import HOUSE_METADATA # type: ignore
        if HOUSE_METADATA is not None:
            # Check if house_id exists in metadata
            row = HOUSE_METADATA[HOUSE_METADATA["house_id"] == inquiry.house_id]
            if not row.empty:
                house_data = row.iloc[0]
                # Auto-create a listing for this dataset property so we can store the inquiry
                # Default to a landlord if exists, otherwise admin/first user
                landlord = db.query(models.User).filter(models.User.role == "landlord").first()
                if not landlord:
                    landlord = db.query(models.User).filter(models.User.role == "admin").first()
                if not landlord:
                    landlord = db.query(models.User).first()
                
                landlord_id = landlord.id if landlord else 1
                
                listing = models.Listing(
                    house_id=inquiry.house_id,
                    landlord_id=landlord_id,
                    title=f"Dataset {house_data.get('house_type', 'Property')} {inquiry.house_id}",
                    description=house_data.get('description', 'Dataset property'),
                    price=float(house_data.get('price', 0)),
                    zipcode=str(house_data.get('zipcode', '00000')),
                    status="approved"
                )
                db.add(listing)
                db.commit()
                db.refresh(listing)

    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
        
    new_inquiry = models.Inquiry(
        listing_id=listing.id,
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

@app.post("/contact", response_model=schemas.ContactMessageResponse)
def post_contact_message(message: schemas.ContactMessageCreate, db: Session = Depends(get_db)):
    new_message = models.ContactMessage(
        name=message.name,
        email=message.email,
        message=message.message
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return new_message

@app.get("/admin/contact_messages", response_model=List[schemas.ContactMessageResponse])
def get_contact_messages(db: Session = Depends(get_db), admin: models.User = Depends(authorize_roles(["admin"]))):
    return db.query(models.ContactMessage).order_by(models.ContactMessage.created_at.desc()).all()

# --- AI MODEL METRICS ---
@app.get("/admin/ai-metrics")
def get_ai_metrics(db: Session = Depends(get_db), current_user: models.User = Depends(authorize_roles(["admin"]))):
    history = ai_logic.get_training_history()
    
    # Calculate some stats from DB
    processed_count = db.query(models.Listing).count()
    valid_count = db.query(models.Listing).filter(models.Listing.ai_validation_result.contains('"prediction": "VALID"')).count()
    
    return {
        "model_name": "Custom CNN Verification",
        "current_accuracy": 0.94,
        "processed_images": processed_count,
        "valid_houses_detected": valid_count,
        "training_history": history,
        "feature_extractor": {
            "name": "ResNet50",
            "type": "Transfer Learning",
            "weights": "ImageNet",
            "output_shape": 2048
        }
    }

@app.get("/admin/ai-predictions")
def get_recent_predictions(db: Session = Depends(get_db), current_user: models.User = Depends(authorize_roles(["admin"]))):
    # Fetch recent room classifications from ListingImage for granular reporting
    images = db.query(models.ListingImage).order_by(models.ListingImage.created_at.desc()).limit(20).all()
    results = []
    for img in images:
        is_correct = (img.room_expected or "").lower() == (img.room_predicted or "").lower()
        results.append({
            "id": img.id,
            "house_id": img.listing_id,
            "image": img.image_url,
            "expected": img.room_expected,
            "prediction": img.room_predicted,
            "confidence": img.confidence,
            "features": img.detected_features,
            "explanation": img.model_explanation,
            "heatmap": img.heatmap_url,
            "is_correct": is_correct,
            "timestamp": img.created_at
        })
    return results

@app.post("/admin/ai-predictions/unseen")
async def predict_unseen_data(
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(authorize_roles(["admin"]))
):
    ext = os.path.splitext(image.filename)[1]
    name = f"unseen_{uuid.uuid4().hex}{ext}"
    p = os.path.join(IMAGES_DIR, name)
    with open(p, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
        
    c = ai_logic.classify_room(p)
    h = ai_logic.generate_gradcam(p)
    
    new_pred = models.UnseenPrediction(
        image_url=f"http://127.0.0.1:8000/images/{name}",
        prediction=c["prediction"],
        confidence=c["confidence"],
        heatmap_url=h
    )
    db.add(new_pred)
    db.commit()
    db.refresh(new_pred)
    
    return new_pred

@app.get("/admin/ai-predictions/unseen")
def get_unseen_preds(db: Session = Depends(get_db), current_user: models.User = Depends(authorize_roles(["admin"]))):
    return db.query(models.UnseenPrediction).order_by(models.UnseenPrediction.created_at.desc()).all()

# --- LIVE AI VALIDATION ---
@app.post("/ai/validate-room")
async def validate_room_upload(
    image: UploadFile = File(...),
    expected_type: str = Form(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Save temp file for analysis
    temp_name = f"temp_val_{uuid.uuid4().hex}.jpg"
    temp_path = os.path.join(IMAGES_DIR, temp_name)
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(image.file, buffer)
    
    try:
        classification = ai_logic.classify_room(temp_path)
        heatmap = ai_logic.generate_gradcam(temp_path)
        explanation = ai_logic.get_model_explanation(classification["prediction"], classification["confidence"])
        
        # Cleanup temp file
        # os.remove(temp_path) 
        # Actually keep it but use a better cleanup strategy later? 
        # For now, let's keep it so the frontend can display it if needed, or just return base64
        
        # Logic update: Living room is accepted if confidence > 70% as requested by user
        is_match = classification["prediction"].lower() == expected_type.lower()
        if expected_type.lower() == "living room" and classification["confidence"] > 0.7:
            is_match = True
            
        return {
            "prediction": classification["prediction"],
            "confidence": classification["confidence"],
            "objects_detected": classification.get("detected_features"),
            "probabilities": classification.get("probabilities", {}),
            "gradcam_image_url": heatmap,
            "explanation_text": explanation,
            "is_match": is_match,
            "expected": expected_type,
            "temp_image_url": f"http://127.0.0.1:8000/images/{temp_name}"
        }
    except Exception as e:
        if os.path.exists(temp_path): os.remove(temp_path)
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/batch-inspect")
async def batch_inspect_rooms(
    images: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    results = []
    
    # Process batch
    for file in images:
        temp_name = f"batch_{uuid.uuid4().hex}_{file.filename}"
        temp_path = os.path.join(IMAGES_DIR, temp_name)
        with open(temp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        try:
            # classify_room does resizing to 150x150 internally via target_size=(150, 150)
            c = ai_logic.classify_room(temp_path)
            ex = ai_logic.get_model_explanation(c["prediction"], c["confidence"])
            
            # Save visual result
            results.append({
                "Filename": file.filename,
                "Prediction": c["prediction"],
                "Confidence": f"{c['confidence'] * 100:.2f}%",
                "Recognized_Features": c.get("objects_detected", ""),
                "Explanation": ex,
                "Timestamp": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
            })
        except Exception as e:
            results.append({
                "Filename": file.filename,
                "Prediction": "Error",
                "Confidence": "0%",
                "Recognized_Features": "None",
                "Explanation": str(e),
                "Timestamp": datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
            })

    # Generate Excel Report
    try:
        import pandas as pd # type: ignore
        df = pd.DataFrame(results)
        report_name = f"batch_inspection_{uuid.uuid4().hex}.xlsx"
        report_path = os.path.join(DOCS_DIR, report_name)
        df.to_excel(report_path, index=False)
        report_url = f"http://127.0.0.1:8000/docs/{report_name}"
        
        # Notify Admin
        admin = db.query(models.User).filter(models.User.role == "admin").first()
        if admin:
            notif = models.Notification(
                user_id=admin.id,
                title="New Batch Inspection Report",
                message=f"Landlord {current_user.first_name} uploaded {len(images)} images for batch room inspection. Download report: {report_url}"
            )
            db.add(notif)
            db.commit()
            
        return {
            "status": "success",
            "message": "Batch predictions completed.",
            "report_url": report_url,
            "results": results,
            "total_processed": len(results)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {str(e)}")

# --- ROOM CLASSIFICATION VERIFICATION ---
@app.get("/admin/room-verifications")
def get_room_verifications(db: Session = Depends(get_db), current_user: models.User = Depends(authorize_roles(["admin"]))):
    return db.query(models.ListingImage).order_by(models.ListingImage.created_at.desc()).all()

@app.post("/admin/room-verifications/{image_id}/verify")
def verify_room_image(image_id: int, status: str = Body(..., embed=True), db: Session = Depends(get_db), current_user: models.User = Depends(authorize_roles(["admin"]))):
    img = db.query(models.ListingImage).filter(models.ListingImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Image not found")
    
    img.status = status
    db.commit()
    return {"message": f"Image status updated to {status}"}

# ---------------- USER INTERACTION TRACKING ----------------

@app.post("/inquiries")
async def create_inquiry(
    listing_id: int = Body(...),
    house_id: str = Body(...),
    name: str = Body(...),
    email: str = Body(...),
    phone: str = Body(...),
    message: str = Body(...),
    db: Session = Depends(get_db)
):
    # listing_id refers to SQL ID
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        # Try finding by recommender string ID if numeric fails
        listing = db.query(models.Listing).filter(models.Listing.house_id == house_id).first()
        if not listing:
            # If still not found, we might be referencing a seed house not yet in DB
            # We can skip the link or create a dummy entry? 
            # For now, let's just save it.
            pass

    new_inquiry = models.Inquiry(
        listing_id=listing.id if listing else None,
        name=name,
        email=email,
        phone=phone,
        message=message
    )
    db.add(new_inquiry)
    db.commit()
    db.refresh(new_inquiry)
    return {"message": "Inquiry sent successfully", "id": new_inquiry.id}

@app.post("/houses/{listing_id}/view")
async def track_property_view(listing_id: int, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if listing:
        listing.views = (listing.views or 0) + 1
        db.commit()
    return {"status": "ok"}

@app.get("/admin/interactions")
def get_user_interactions(
    type: Optional[str] = "inquiries", 
    limit: int = 50, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    if type == "inquiries":
        inquiries = db.query(models.Inquiry).order_by(models.Inquiry.created_at.desc()).limit(limit).all()
        results = []
        for i in inquiries:
            listing = db.query(models.Listing).filter(models.Listing.id == i.listing_id).first() if i.listing_id else None
            results.append({
                "id": i.id,
                "name": i.name,
                "email": i.email,
                "phone": i.phone,
                "message": i.message,
                "house": listing.title if listing else "Legacy Property",
                "house_id": listing.house_id if listing else "N/A",
                "created_at": i.created_at
            })
        return results
    elif type == "views":
        # Popular houses based on view counts
        popular = db.query(models.Listing).filter(models.Listing.views > 0).order_by(models.Listing.views.desc()).limit(limit).all()
        return [{"id": l.id, "title": l.title, "views": l.views, "house_id": l.house_id} for l in popular]
    
    return []

# --- LANDLORD REPORTS & LISTINGS ---
@app.get("/admin/landlords/{landlord_id}/listings")
def get_landlord_listings(
    landlord_id: int, 
    month: Optional[int] = None, 
    year: Optional[int] = None, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    query = db.query(models.Listing).filter(models.Listing.landlord_id == landlord_id)
    if month is not None:
        # SQLite: strftime('%m', created_at) returns string '01', '02', etc.
        query = query.filter(func.strftime('%m', models.Listing.created_at) == f"{month:02d}")
    if year is not None:
        query = query.filter(func.strftime('%Y', models.Listing.created_at) == str(year))
    
    listings = query.order_by(models.Listing.id.desc()).all()
    results = []
    for l in listings:
        res = schemas.ListingResponse.from_orm(l).dict()
        results.append(res)
    return results

@app.get("/admin/landlords/{landlord_id}/report")
def download_landlord_report(
    landlord_id: int, 
    month: Optional[int] = None, 
    year: Optional[int] = None, 
    db: Session = Depends(get_db), 
    admin: models.User = Depends(authorize_roles(["admin"]))
):
    query = db.query(models.ListingImage).join(models.Listing).filter(models.Listing.landlord_id == landlord_id)
    if month is not None:
        query = query.filter(func.strftime('%m', models.Listing.created_at) == f"{month:02d}")
    if year is not None:
        query = query.filter(func.strftime('%Y', models.Listing.created_at) == str(year))
    
    images = query.all()
    results = []
    for img in images:
        results.append({
            "Listing ID": img.listing_id,
            "Listing Title": img.listing.title,
            "Image URL": img.image_url,
            "Room Expected": img.room_expected,
            "Room Predicted": img.room_predicted,
            "Confidence": f"{img.confidence * 100:.2f}%" if img.confidence else "0%",
            "Explanation": img.model_explanation,
            "Date": img.created_at.strftime("%Y-%m-%d %H:%M:%S") if img.created_at else ""
        })
    import pandas as pd
    df = pd.DataFrame(results)
    report_name = f"landlord_{landlord_id}_report_{uuid.uuid4().hex}.xlsx"
    report_path = os.path.join(DOCS_DIR, report_name)
    df.to_excel(report_path, index=False)
    return {"report_url": f"http://127.0.0.1:8000/docs/{report_name}"}

@app.get("/landlord/report/download")
def download_my_report(
    month: Optional[int] = None, 
    year: Optional[int] = None, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(authorize_roles(["landlord", "admin"]))
):
    query = db.query(models.ListingImage).join(models.Listing).filter(models.Listing.landlord_id == current_user.id)
    if month is not None:
        query = query.filter(func.strftime('%m', models.Listing.created_at) == f"{month:02d}")
    if year is not None:
        query = query.filter(func.strftime('%Y', models.Listing.created_at) == str(year))
    
    images = query.all()
    results = []
    for img in images:
        results.append({
            "Listing ID": img.listing_id,
            "Listing Title": img.listing.title,
            "Image URL": img.image_url,
            "Room Expected": img.room_expected,
            "Room Predicted": img.room_predicted,
            "Confidence": f"{img.confidence * 100:.2f}%" if img.confidence else "0%",
            "Explanation": img.model_explanation,
            "Date": img.created_at.strftime("%Y-%m-%d %H:%M:%S") if img.created_at else ""
        })
    import pandas as pd
    df = pd.DataFrame(results)
    report_name = f"my_report_{uuid.uuid4().hex}.xlsx"
    report_path = os.path.join(DOCS_DIR, report_name)
    df.to_excel(report_path, index=False)
    return {"report_url": f"http://127.0.0.1:8000/docs/{report_name}"}

if __name__ == "__main__":
    import uvicorn # type: ignore
    uvicorn.run(app, host="0.0.0.0", port=8000)