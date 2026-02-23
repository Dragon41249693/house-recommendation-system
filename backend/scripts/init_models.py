import os
import pandas as pd
import numpy as np
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize

# PATHS
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) # backend/
DATA_DIR = os.path.join(BASE_DIR, "data")
DATASET_DIR = r"C:\Users\user\Documents\House_recommender\Dataset"
HOUSES_CSV = os.path.join(DATASET_DIR, "houses_data.csv")
VECTORIZER_PATH = os.path.join(DATA_DIR, "vectorizer.pkl")
TEXT_FEATURES_PATH = os.path.join(DATA_DIR, "house_text_features.npy")

def create_description(row):
    return (
        f"A house with {row['bedrooms']} bedrooms, {row['bathrooms']} bathrooms, "
        f"and an area of {row['area_sqft']} square feet. "
        f"Located in zipcode {row['zipcode']} and priced at ${row['price']}."
    )

def init_models():
    print("Initializing models...")
    
    # 1. Load Data
    if not os.path.exists(HOUSES_CSV):
        raise FileNotFoundError(f"Dataset not found at {HOUSES_CSV}")
        
    df = pd.read_csv(HOUSES_CSV)
    print(f"Loaded {len(df)} houses from CSV")
    
    # 2. Create Descriptions
    print("Creating descriptions...")
    df['description'] = df.apply(create_description, axis=1)
    
    # 3. Fit Vectorizer
    print("Fitting TF-IDF Vectorizer...")
    # Matches original script parameters
    vectorizer = TfidfVectorizer(max_features=500, stop_words='english')
    text_features = vectorizer.fit_transform(df['description'])
    
    # 4. Normalize
    text_features = normalize(text_features)
    
    # 5. Save Features
    np.save(TEXT_FEATURES_PATH, text_features.toarray())
    print(f"Saved text features to {TEXT_FEATURES_PATH}")
    
    # 6. Save Vectorizer
    with open(VECTORIZER_PATH, "wb") as f:
        pickle.dump(vectorizer, f)
    print(f"Saved vectorizer to {VECTORIZER_PATH}")
    
    print("Initialization complete!")

if __name__ == "__main__":
    init_models()
