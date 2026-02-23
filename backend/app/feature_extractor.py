import os
import pickle
import numpy as np
from PIL import Image
from sklearn.feature_extraction.image import PatchExtractor
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.preprocessing import normalize

class ImageFeatureExtractor:
    def __init__(self):
        self.patch_extractor = PatchExtractor(patch_size=(10, 10), max_patches=100, random_state=0)

    def extract(self, image_path):
        """
        Extracts features from an image using PatchExtractor.
        Matches logic from Dataset/scripts/extract_image_features.py
        """
        try:
            img = Image.open(image_path).convert('L')  # Convert to grayscale
            img = np.array(img)
            
            # PatchExtractor expects (n_samples, n_rows, n_cols)
            # We add a dimension to make it (1, height, width)
            patches = self.patch_extractor.transform(img[np.newaxis, :, :])
            
            # Mean of patches, flattened
            features = patches.mean(axis=0).flatten()
            
            # Normalize (L2 is default for sklearn normalize, which was used in original script)
            # Reshape to (1, -1) for normalize, then flatten back
            features = normalize(features.reshape(1, -1)).flatten()
            
            return features
        except Exception as e:
            print(f"Error extracting image features: {e}")
            return None

class TextFeatureExtractor:
    def __init__(self, vectorizer_path=None):
        self.vectorizer = None
        self.vectorizer_path = vectorizer_path
        if vectorizer_path and os.path.exists(vectorizer_path):
            self.load_vectorizer(vectorizer_path)

    def fit(self, corpus, max_features=500):
        """
        Fits a new TfidfVectorizer.
        Matches logic from Dataset/scripts/extract_text_features.py
        """
        self.vectorizer = TfidfVectorizer(max_features=max_features, stop_words='english')
        self.vectorizer.fit(corpus)
        print("Text feature extractor fitted")

    def transform(self, text_list):
        """
        Transforms text into features.
        """
        if self.vectorizer is None:
            raise RuntimeError("Vectorizer not loaded or fitted")
        
        features = self.vectorizer.transform(text_list)
        return normalize(features).toarray()

    def save_vectorizer(self, path):
        if self.vectorizer is None:
            raise RuntimeError("No vectorizer to save")
        with open(path, 'wb') as f:
            pickle.dump(self.vectorizer, f)
        print(f"Vectorizer saved to {path}")

    def load_vectorizer(self, path):
        with open(path, 'rb') as f:
            self.vectorizer = pickle.load(f)
        print(f"Vectorizer loaded from {path}")
