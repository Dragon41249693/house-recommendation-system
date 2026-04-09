import os
import re
import math
import numpy as np
import pandas as pd
import random
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from typing import Dict, Any, List, Optional
from .feature_extractor import TextFeatureExtractor
from . import ai_logic

# ---------------- PATHS ----------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "data")
IMAGES_DIR = os.path.join(DATA_DIR, "images")

# ---------------- GLOBAL DATA ----------------
IMAGE_FEATURES = None
TEXT_FEATURES = None
HOUSE_IDS = None
HOUSE_METADATA = None
TEXT_EXTRACTOR = None

# Weights for the hybrid scoring system
WEIGHTS = {
    "text": 0.7,      # Similarity of natural language description
    "structural": 0.3 # Matching beds/baths/price perfectly
}

# ---------------- LOAD DATA ----------------
def load_data():
    global IMAGE_FEATURES, TEXT_FEATURES, HOUSE_IDS, HOUSE_METADATA
    global TEXT_EXTRACTOR

    try:
        if not os.path.exists(IMAGES_DIR):
            os.makedirs(IMAGES_DIR)

        print(f"Loading data from {DATA_DIR}...")
        IMAGE_FEATURES = np.load(os.path.join(DATA_DIR, "house_image_features.npy"))
        TEXT_FEATURES = np.load(os.path.join(DATA_DIR, "house_text_features.npy"))
        HOUSE_IDS = pd.read_csv(os.path.join(DATA_DIR, "house_ids.csv"))
        
        HOUSE_METADATA = pd.read_csv(os.path.join(DATA_DIR, "houses_data.csv"))
        
        if len(HOUSE_IDS) == len(HOUSE_METADATA):
            HOUSE_METADATA["house_id"] = HOUSE_IDS["house_id"]
        
        # Ensure columns exist
        for col in ["landlord_phone", "legal_docs", "image_url", "landlord_id", "status", "house_type", "bedroom_image", "kitchen_image", "bathroom_image", "has_pool", "has_garage", "has_gym", "living_rooms", "kitchens"]:
            if col not in HOUSE_METADATA.columns:
                if col == "status":
                    HOUSE_METADATA[col] = "approved"
                elif col == "house_type":
                    HOUSE_METADATA[col] = "House"
                elif col.startswith("has_"):
                    HOUSE_METADATA[col] = False
                elif col in ["living_rooms", "kitchens"]:
                    HOUSE_METADATA[col] = 1
                else:
                    HOUSE_METADATA[col] = None

        # CRITICAL: Replace NaN with None for JSON compliance
        HOUSE_METADATA = HOUSE_METADATA.replace({np.nan: None})

        TEXT_EXTRACTOR = TextFeatureExtractor(os.path.join(DATA_DIR, "vectorizer.pkl"))
        
        print(f"✅ System Ready: {len(HOUSE_IDS)} verified residences indexed with ResNet50 features.")
    except Exception as e:
        print(f"Error loading data: {e}")

# ---------------- UTILS ----------------
def parse_query_intent(query: str):
    """Extracts numerical intents like '3 bedrooms' from query string."""
    intent: Dict[str, Optional[int]] = {"bedrooms": None, "bathrooms": None}
    
    # Simple regex for 'X bedroom' or 'X bd'
    bed_match = re.search(r"(\d+)\s*(?:bed|bd|bedroom)", query, re.I)
    if bed_match: intent["bedrooms"] = int(bed_match.group(1))
    
    bath_match = re.search(r"(\d+)\s*(?:bath|ba|bathroom)", query, re.I)
    if bath_match: intent["bathrooms"] = int(bath_match.group(1))
    
    return intent

# ---------------- ADD HOUSE ----------------
def add_house(house_data: dict, image_path: str, status="pending"):
    global IMAGE_FEATURES, TEXT_FEATURES, HOUSE_IDS, HOUSE_METADATA
    
    try:
        new_id_idx = len(HOUSE_IDS) + 1
        new_house_id = f"house_{new_id_idx}"
        
        # 1. Validation and Feature Extraction using AI Pipeline
        validation = ai_logic.validate_image(image_path)
        img_feats = ai_logic.extract_resnet_features(image_path)
        
        # Priority: Official User Narrative > Generic Build Story
        user_narrative = house_data.get('description')
        if user_narrative:
            description = user_narrative
        else:
            description = (
                f"A luxury {house_data.get('bedrooms')} bedroom, {house_data.get('bathrooms')} bathroom sanctuary. "
                f"Spanning {house_data.get('area_sqft')} square feet of architectural excellence. "
                f"Located in zipcode {house_data.get('zipcode')}."
            )
        
        text_feats = TEXT_EXTRACTOR.transform([description])[0]
        
        # 2. Update Core Data
        IMAGE_FEATURES = np.vstack([IMAGE_FEATURES, img_feats])
        TEXT_FEATURES = np.vstack([TEXT_FEATURES, text_feats])
        
        new_id_row = pd.DataFrame({"house_id": [new_house_id]})
        HOUSE_IDS = pd.concat([HOUSE_IDS, new_id_row], ignore_index=True)
        
        new_meta_row = pd.DataFrame([{**house_data, "house_id": new_house_id, "status": status}])
        HOUSE_METADATA = pd.concat([HOUSE_METADATA, new_meta_row], ignore_index=True)
        
        # 3. Persist
        np.save(os.path.join(DATA_DIR, "house_image_features.npy"), IMAGE_FEATURES)
        np.save(os.path.join(DATA_DIR, "house_text_features.npy"), TEXT_FEATURES)
        HOUSE_IDS.to_csv(os.path.join(DATA_DIR, "house_ids.csv"), index=False)
        HOUSE_METADATA.to_csv(os.path.join(DATA_DIR, "houses_data.csv"), index=False)
        
        # 4. Clear Cache
        get_cached_recommendations.cache_clear()
        
        return new_house_id, validation, img_feats
    except Exception as e:
        print(f"❌ Error adding house: {e}")
        return None, None, None

# ---------------- VISUAL SIMILARITY ----------------
def find_visually_similar(image_vector, top_k=3):
    """
    Finds houses with high visual similarity using ResNet50 feature vectors.
    """
    if IMAGE_FEATURES is None or image_vector is None: return []
    
    # Reshape vector if needed
    user_vec = image_vector.reshape(1, -1)
    
    # Compute similarity against all indexed houses
    similarities = cosine_similarity(user_vec, IMAGE_FEATURES)[0]
    
    # Get top_k indices
    top_indices = similarities.argsort()[::-1][:top_k+1] # +1 in case the image itself is indexed
    
    results = []
    for idx in top_indices:
        if idx >= len(HOUSE_METADATA): continue
        row = HOUSE_METADATA.iloc[idx]
        score = float(similarities[idx])
        
        # Skip if score is 1.0 (it's likely the same image being uploaded or indexed)
        if score > 0.9999: continue
        
        results.append({
            "house_id": str(row.get("house_id")),
            "score": round(score, 2),
            "town": row.get("town"),
            "price": row.get("price")
        })
        
        if len(results) >= top_k: break
        
    return results

def update_house_status(house_id: str, status: str):
    global HOUSE_METADATA
    if HOUSE_METADATA is None: return False
    
    try:
        # Update in-memory metadata
        df = HOUSE_METADATA
        if house_id in df["house_id"].values:
            df.loc[df["house_id"] == house_id, "status"] = status
            
            # Save to CSV
            csv_path = os.path.join(DATA_DIR, "houses_data.csv")
            df.to_csv(csv_path, index=False)
            
            # Clear Cache
            get_cached_recommendations.cache_clear()
            return True
        return False
    except Exception as e:
        print(f"Error updating house status in CSV: {e}")
        return False

# ---------------- FILTER ----------------
def filter_houses(min_price=None, max_price=None, location=None, town=None, county=None, landlord_id=None, status="approved", bedrooms=None, bathrooms=None, house_type=None, has_pool=None, has_garage=None, has_gym=None):
    print(f"DEBUG: filter_houses called with beds={bedrooms}, town={town}, county={county}, max_price={max_price}")
    if HOUSE_METADATA is None: return pd.DataFrame()
    df = HOUSE_METADATA.copy()

    # Clean town/area and county strings (remove commas, trailing spaces)
    if town: town = str(town).replace(',', '').strip()
    if county: county = str(county).replace(',', '').strip()

    if status:
        if "status" in df.columns:
            df = df[df["status"].fillna("approved") == status]

    if min_price: df = df[df["price"] >= float(min_price)]
    if max_price: df = df[df["price"] <= float(max_price)]
    if location and str(location).isdigit():
        df = df[df["zipcode"] == int(location)]
    
    if town:
        df = df[df["town"].fillna("").str.contains(town, case=False, na=False)]
    
    if county:
        df = df[df["county"].fillna("").str.contains(county, case=False, na=False)]
    
    if landlord_id:
        df = df[pd.to_numeric(df["landlord_id"], errors="coerce") == float(landlord_id)]
    
    if bedrooms:
        try:
            b = int(bedrooms)
            if b >= 4:
                df = df[df["bedrooms"] >= b]
            else:
                df = df[df["bedrooms"] == b]
        except:
            pass
        
    if bathrooms:
        df = df[df["bathrooms"] >= float(bathrooms)]
        
    if house_type and house_type.lower() != 'all':
        df = df[df["house_type"].fillna("").str.lower() == house_type.lower()]
    
    if has_pool is not None:
        df = df[df["has_pool"] == bool(has_pool)]
    if has_garage is not None:
        df = df[df["has_garage"] == bool(has_garage)]
    if has_gym is not None:
        df = df[df["has_gym"] == bool(has_gym)]
    
    return df

def haversine(lat1, lon1, lat2, lon2):
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None: return None
    R = 6371  # Earth radius in km
    dLat = math.radians(lat2 - lat1)
    dLon = math.radians(lon2 - lon1)
    a = (math.sin(dLat/2)**2 +
         math.cos(math.radians(lat1)) *
         math.cos(math.radians(lat2)) *
         math.sin(dLon/2)**2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    return R * c

# ---------------- RECOMMEND ----------------
from functools import lru_cache

@lru_cache(maxsize=100)
def get_cached_recommendations(description, min_price, max_price, location, town, county, status, bedrooms, bathrooms, house_type, has_pool, has_garage, has_gym, landlord_id, top_k, user_lat=None, user_lng=None):
    return _recommend_houses_internal(description, min_price, max_price, location, town, county, status, bedrooms, bathrooms, house_type, has_pool, has_garage, has_gym, landlord_id, top_k, user_lat, user_lng)

def recommend_houses(description: str, min_price=None, max_price=None, location=None, town=None, county=None, status="approved", bedrooms=None, bathrooms=None, house_type=None, has_pool=None, has_garage=None, has_gym=None, landlord_id=None, top_k=5, user_lat=None, user_lng=None):
    return get_cached_recommendations(description, min_price, max_price, location, town, county, status, bedrooms, bathrooms, house_type, has_pool, has_garage, has_gym, landlord_id, top_k, user_lat, user_lng)

def _recommend_houses_internal(description: str, min_price=None, max_price=None, location=None, town=None, county=None, status="approved", bedrooms=None, bathrooms=None, house_type=None, has_pool=None, has_garage=None, has_gym=None, landlord_id=None, top_k=5, user_lat=None, user_lng=None):
    print(f"DEBUG: suggest_houses called for: '{description}' with beds={bedrooms}")
    if TEXT_FEATURES is None: return [{"error": "Model not ready"}]

    filtered_df = filter_houses(min_price, max_price, location, town, county, landlord_id=landlord_id, status=status, bedrooms=bedrooms, bathrooms=bathrooms, house_type=house_type, has_pool=has_pool, has_garage=has_garage, has_gym=has_gym)
    if filtered_df.empty: return []

    user_vec = TEXT_EXTRACTOR.transform([description])[0].reshape(1, -1)
    query_intent = parse_query_intent(description)
    filtered_indices = filtered_df.index.tolist()
    all_scores = cosine_similarity(user_vec, TEXT_FEATURES)[0]
    
    # Advanced: Keyword Boosting (Amenities)
    amenities = ["pool", "gym", "garden", "parking", "garage", "modern", "luxury", "balcony", "security", "wifi", "internet"]
    user_query_lower = description.lower()
    boosted_keywords = [a for a in amenities if a in user_query_lower]

    results: List[Dict[str, Any]] = []
    for idx in filtered_indices:
        row = HOUSE_METADATA.iloc[idx]
        t_score = all_scores[idx]
        
        # 1. Structural Matching
        s_score = 0.0
        match_reasons = []
        if query_intent["bedrooms"] and int(row["bedrooms"]) == query_intent["bedrooms"]:
            s_score += 0.5
            match_reasons.append(f"{row['bedrooms']} Bedrooms match")
        if query_intent["bathrooms"] and int(row["bathrooms"]) == query_intent["bathrooms"]:
            s_score += 0.5
            match_reasons.append(f"{row['bathrooms']} Bathrooms match")
        
        # 2. Keyword Boosting (Amenities)
        k_score = 0.0
        row_desc_lower = str(row.get("description", "")).lower()
        for kw in boosted_keywords:
            if kw in row_desc_lower:
                k_score += 0.1
                match_reasons.append(f"Includes {kw.capitalize()}")
        
        # 3. Match Explanations based on Text Similarity
        if t_score > 0.7:
            match_reasons.append("Highly similar to your search description")
        elif t_score > 0.4:
            match_reasons.append("Matches your lifestyle preferences")
            
        lat = float(row["latitude"]) if row.get("latitude") and not pd.isna(row["latitude"]) else -1.2833 + random.uniform(-0.03, 0.03)
        lng = float(row["longitude"]) if row.get("longitude") and not pd.isna(row["longitude"]) else 36.8167 + random.uniform(-0.03, 0.03)

        # 4. Distance Scoring
        dist = haversine(user_lat, user_lng, lat, lng)
        dist_score = 0.0
        if dist is not None:
            # Score decreases with distance, 0 after 20km
            dist_score = max(0, 1.0 - (dist / 15.0))
            match_reasons.append(f"{dist:.1f}km away")

        # Compile Recommendation Reason
        # Get unique and best reasons
        unique_reasons = []
        for r in match_reasons:
            if r not in unique_reasons: unique_reasons.append(r)
        
        reason = " • ".join(unique_reasons[:3]) if unique_reasons else "Great overall match for your search"
        
        # 5. Hybrid Final Score
        # Components: Text(40%), Structural(30%), Distance(20%), Amenities(10%)
        if dist is not None:
            final_score = (0.4 * t_score) + (0.3 * min(s_score, 1.0)) + (0.2 * dist_score) + (0.1 * min(k_score, 1.0))
        else:
            # Without distance: Text(60%), Structural(30%), Amenities(10%)
            final_score = (0.6 * t_score) + (0.3 * min(s_score, 1.0)) + (0.1 * min(k_score, 1.0))

        # Image fallback check
        img_url = row.get("image_url")
        if not img_url:
            # Check local file existence for house_<ID>.jpg
            local_img_path = os.path.join(IMAGES_DIR, f"{row.get('house_id')}.jpg")
            if os.path.exists(local_img_path):
                img_url = f"/api/images/{row.get('house_id')}.jpg"
            else:
                # Default high-quality placeholder
                img_url = "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800"

        results.append({
            "house_id": str(row.get("house_id", "unknown")),
            "price": float(row["price"]) if row.get("price") else 0.0,
            "zipcode": int(row["zipcode"]) if row.get("zipcode") else 0,
            "bedrooms": int(row["bedrooms"]) if row.get("bedrooms") else 0,
            "bathrooms": float(row["bathrooms"]) if row.get("bathrooms") else 0.0,
            "area_sqft": int(row["area_sqft"]) if row.get("area_sqft") else 0,
            "town": row.get("town"),
            "county": row.get("county"),
            "latitude": lat,
            "longitude": lng,
            "distance": round(float(dist), 2) if dist is not None else None,
            "image_url": img_url,
            "bedroom_image": row.get("bedroom_image"),
            "kitchen_image": row.get("kitchen_image"),
            "bathroom_image": row.get("bathroom_image"),
            "house_type": row.get("house_type", "House"),
            "landlord_phone": row.get("landlord_phone"),
            "landlord_id": str(row.get("landlord_id")) if row.get("landlord_id") else None,
            "legal_docs": row.get("legal_docs"),
            "description": row.get("description"),
            "status": str(row.get("status", "pending")),
            "score": float(final_score),
            "match_quality": "High" if final_score > 0.6 else "Medium",
            "recommendation_reason": reason
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:top_k]
