import numpy as np
import os

data_dir = r"c:\Users\user\Documents\House_recommender\backend\data"
img_features = np.load(os.path.join(data_dir, "house_image_features.npy"))
text_features = np.load(os.path.join(data_dir, "house_text_features.npy"))

print(f"Image Features Shape: {img_features.shape}")
print(f"Text Features Shape: {text_features.shape}")
