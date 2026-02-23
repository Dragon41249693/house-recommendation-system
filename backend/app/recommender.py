import os
import re
import numpy as np
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from .feature_extractor import ImageFeatureExtractor, TextFeatureExtractor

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
IMAGE_EXTRACTOR = None

# Weights for the hybrid scoring system
WEIGHTS = {
    "text": 0.7,      # Similarity of natural language description
    "structural": 0.3 # Matching beds/baths/price perfectly
}

# ---------------- LOAD DATA ----------------
def load_data():
    global IMAGE_FEATURES, TEXT_FEATURES, HOUSE_IDS, HOUSE_METADATA
    global TEXT_EXTRACTOR, IMAGE_EXTRACTOR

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
        for col in ["landlord_phone", "legal_docs", "image_url", "landlord_id", "status", "house_type", "bedroom_image", "kitchen_image", "bathroom_image"]:
            if col not in HOUSE_METADATA.columns:
                if col == "status":
                    HOUSE_METADATA[col] = "approved"
                elif col == "house_type":
                    HOUSE_METADATA[col] = "House"
                else:
                    HOUSE_METADATA[col] = None

        # CRITICAL: Replace NaN with None for JSON compliance
        HOUSE_METADATA = HOUSE_METADATA.replace({np.nan: None})

        TEXT_EXTRACTOR = TextFeatureExtractor(os.path.join(DATA_DIR, "vectorizer.pkl"))
        IMAGE_EXTRACTOR = ImageFeatureExtractor()
        
        print(f"✅ System Ready: {len(HOUSE_IDS)} verified residences indexed.")
    except Exception as e:
        print(f"Error loading data: {e}")

# ---------------- UTILS ----------------
def parse_query_intent(query: str):
    """Extracts numerical intents like '3 bedrooms' from query string."""
    intent = {"bedrooms": None, "bathrooms": None}
    
    # Simple regex for 'X bedroom' or 'X bd'
    bed_match = re.search(r"(\d+)\s*(?:bed|bd|bedroom)", query, re.I)
    if bed_match: intent["bedrooms"] = int(bed_match.group(1))
    
    bath_match = re.search(r"(\d+)\s*(?:bath|ba|bathroom)", query, re.I)
    if bath_match: intent["bathrooms"] = int(bath_match.group(1))
    
    return intent

# ---------------- ADD HOUSE ----------------
def add_house(house_data: dict, image_path: str):
    global IMAGE_FEATURES, TEXT_FEATURES, HOUSE_IDS, HOUSE_METADATA
    
    try:
        new_id_idx = len(HOUSE_IDS) + 1
        new_house_id = f"house_{new_id_idx}"
        
        # 1. Extract Features
        img_feats = IMAGE_EXTRACTOR.extract(image_path)
        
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
        
        new_meta_row = pd.DataFrame([{**house_data, "house_id": new_house_id}])
        HOUSE_METADATA = pd.concat([HOUSE_METADATA, new_meta_row], ignore_index=True)
        
        # 3. Persist
        np.save(os.path.join(DATA_DIR, "house_image_features.npy"), IMAGE_FEATURES)
        np.save(os.path.join(DATA_DIR, "house_text_features.npy"), TEXT_FEATURES)
        HOUSE_IDS.to_csv(os.path.join(DATA_DIR, "house_ids.csv"), index=False)
        HOUSE_METADATA.to_csv(os.path.join(DATA_DIR, "houses_data.csv"), index=False)
        
        # 4. Clear Cache to ensure the new house shows up immediately
        get_cached_recommendations.cache_clear()
        
        return new_house_id
    except Exception as e:
        print(f"❌ Error adding house: {e}")
        return None

# ---------------- FILTER ----------------
# ---------------- FILTER ----------------
def filter_houses(min_price=None, max_price=None, location=None, landlord_id=None, status="approved", bedrooms=None, bathrooms=None, house_type=None):
    if HOUSE_METADATA is None: return pd.DataFrame()
    df = HOUSE_METADATA.copy()

    if status:
        # Some legacy rows might be null, treat as approved for existing data
        if "status" in df.columns:
            df = df[df["status"].fillna("approved") == status]

    if min_price: df = df[df["price"] >= float(min_price)]
    if max_price: df = df[df["price"] <= float(max_price)]
    if location and str(location).isdigit():
        df = df[df["zipcode"] == int(location)]
    
    if landlord_id:
        # Some legacy rows might have NaN or strings, ensure comparison is robust
        df = df[df["landlord_id"].astype(str) == str(landlord_id)]
    
    if bedrooms:
        df = df[df["bedrooms"] >= int(bedrooms)]
        
    if bathrooms:
        df = df[df["bathrooms"] >= float(bathrooms)]
        
    if house_type and house_type.lower() != 'all':
        df = df[df["house_type"].fillna("").str.lower() == house_type.lower()]
    
    return df

# ---------------- RECOMMEND ----------------
from functools import lru_cache

@lru_cache(maxsize=100)
def get_cached_recommendations(description, min_price, max_price, location, status, bedrooms, bathrooms, house_type, top_k):
    return _recommend_houses_internal(description, min_price, max_price, location, status, bedrooms, bathrooms, house_type, top_k)

def recommend_houses(description: str, min_price=None, max_price=None, location=None, status="approved", bedrooms=None, bathrooms=None, house_type=None, top_k=5):
    return get_cached_recommendations(description, min_price, max_price, location, status, bedrooms, bathrooms, house_type, top_k)

def _recommend_houses_internal(description: str, min_price=None, max_price=None, location=None, status="approved", bedrooms=None, bathrooms=None, house_type=None, top_k=5):
    if TEXT_FEATURES is None: return [{"error": "Model not ready"}]

    # 1. Broad Filter (Hard constraints)
    filtered_df = filter_houses(min_price, max_price, location, landlord_id=None, status=status, bedrooms=bedrooms, bathrooms=bathrooms, house_type=house_type)
    if filtered_df.empty: return []

    # 2. Semantic Score (NLP)
    user_vec = TEXT_EXTRACTOR.transform([description])[0].reshape(1, -1)
    
    # We must compute similarity only for filtered indices to map back correctly, 
    # OR map filtered indices to global indices.
    # The TEXT_FEATURES usage: cosine_similarity returns shape (1, N_total).
    # We need scores for the specific indices in filtered_df.
    filtered_indices = filtered_df.index.tolist()
    
    # Global scores
    all_scores = cosine_similarity(user_vec, TEXT_FEATURES)[0]
    
    # 3. Intent Awareness
    query_intent = parse_query_intent(description)

    # 4. Hybrid Scoring
    results = []
    
    for idx in filtered_indices:
        row = HOUSE_METADATA.iloc[idx]
        t_score = all_scores[idx]
        
        s_score = 0.0
        if query_intent["bedrooms"] and int(row["bedrooms"]) == query_intent["bedrooms"]:
            s_score += 0.5
        if query_intent["bathrooms"] and int(row["bathrooms"]) == query_intent["bathrooms"]:
            s_score += 0.5
            
        final_score = (t_score * WEIGHTS["text"]) + (s_score * WEIGHTS["structural"])

        results.append({
            "house_id": str(row.get("house_id", "unknown")),
            "price": float(row["price"]) if row.get("price") else 0.0,
            "zipcode": int(row["zipcode"]) if row.get("zipcode") else 0,
            "bedrooms": int(row["bedrooms"]) if row.get("bedrooms") else 0,
            "bathrooms": float(row["bathrooms"]) if row.get("bathrooms") else 0.0,
            "area_sqft": int(row["area_sqft"]) if row.get("area_sqft") else 0,
            "image_url": row.get("image_url"),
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
            "match_quality": "High" if final_score > 0.6 else "Medium"
        })

    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:top_k]
