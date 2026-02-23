import pandas as pd
import numpy as np
import os
import shutil
import re

DATA_DIR = r"c:\Users\user\Documents\House_recommender\backend\data"
DATASET_CSV = r"c:\Users\user\Documents\House_recommender\Dataset\houses_data.csv"

def align_data():
    print("Alignment started...")
    # Load IDs and Images
    ids_df = pd.read_csv(os.path.join(DATA_DIR, "house_ids.csv"))
    img_feats = np.load(os.path.join(DATA_DIR, "house_image_features.npy"))
    
    # Load Metadata (Source of Truth for Text)
    # We copy it first
    if not os.path.exists(os.path.join(DATA_DIR, "houses_data.csv")) or os.path.getsize(os.path.join(DATA_DIR, "houses_data.csv")) == 0:
        print("Copying houses_data.csv...")
        shutil.copy(DATASET_CSV, os.path.join(DATA_DIR, "houses_data.csv"))
        
    meta_df = pd.read_csv(os.path.join(DATA_DIR, "houses_data.csv"))
    
    print(f"IDs: {len(ids_df)}, Images: {img_feats.shape}, Meta: {len(meta_df)}")
    
    # Check if we can parse IDs
    def extract_id(s):
        m = re.search(r'house_(\d+)', str(s))
        if m:
            return int(m.group(1))
        return -1
        
    ids_df['numeric_id'] = ids_df['house_id'].apply(extract_id)
    
    # Check if we have 1..N covering all
    max_id = ids_df['numeric_id'].max()
    min_id = ids_df['numeric_id'].min()
    print(f"ID Range: {min_id} to {max_id}")
    
    # Re-order Images and IDs to match 1..N (assuming Meta is 1..N)
    # 0-based index in Meta corresponds to House X?
    # Usually House 1 is row 0.
    
    # Create a mapping from numeric_id to index in current ids_df
    id_to_idx = {row['numeric_id']: idx for idx, row in ids_df.iterrows()}
    
    # New ordered lists
    new_img_feats = []
    new_ids = []
    
    # We iterate through the Metadata length (assuming it defines the scope)
    # Meta index i corresponds to House i+1
    aligned_count = 0
    
    valid_indices = []
    
    for i in range(len(meta_df)):
        target_id = i + 1 # House 1, House 2...
        if target_id in id_to_idx:
            original_idx = id_to_idx[target_id]
            new_img_feats.append(img_feats[original_idx])
            new_ids.append(ids_df.iloc[original_idx]['house_id'])
            valid_indices.append(i) # Keep this metadata row
            aligned_count += 1
        else:
            print(f"Warning: House {target_id} missing in images.")
            # If missing, what do?
            # We must drop this row from Metadata and Text Features too!
            
    print(f"Aligned {aligned_count} houses.")
    
    if aligned_count < len(meta_df):
        print("Dropping mismatch rows from Metadata and Text...")
        # Load Text
        text_feats = np.load(os.path.join(DATA_DIR, "house_text_features.npy"))
        
        # Filter Meta
        meta_df = meta_df.iloc[valid_indices].reset_index(drop=True)
        # Filter Text
        text_feats = text_feats[valid_indices]
        
        # Save filtered
        meta_df.to_csv(os.path.join(DATA_DIR, "houses_data.csv"), index=False)
        np.save(os.path.join(DATA_DIR, "house_text_features.npy"), text_feats)
        print("Updated Metadata and Text Features.")

    # Save ordered Images and IDs
    new_img_feats = np.array(new_img_feats)
    new_ids_df = pd.DataFrame({'house_id': new_ids})
    
    np.save(os.path.join(DATA_DIR, "house_image_features.npy"), new_img_feats)
    new_ids_df.to_csv(os.path.join(DATA_DIR, "house_ids.csv"), index=False)
    print("Updated Image Features and IDs.")
    
    print("Alignment Complete.")

if __name__ == "__main__":
    align_data()
