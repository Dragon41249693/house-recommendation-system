import os 
import pickle 
import numpy as np 
 
BASE_DIR = os.path.dirname(os.path.abspath(__file__)) 
DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "data") 
 
VECTORIZER = None 
 
def load_vectorizer(): 
    global VECTORIZER 
    with open(os.path.join(DATA_DIR, "vectorizer.pkl"), "rb") as f: 
        VECTORIZER = pickle.load(f) 
    print("✅ TF-IDF vectorizer loaded") 
 
def extract_text_feature(text: str) -> np.ndarray: 
    if VECTORIZER is None: 
        raise RuntimeError("Vectorizer not loaded") 
    return VECTORIZER.transform([text]).toarray().flatten()