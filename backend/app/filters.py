import pandas as pd 
import os 
 
BASE_DIR = os.path.dirname(os.path.abspath(__file__)) 
DATA_DIR = os.path.join(os.path.dirname(BASE_DIR), "data") 
CSV_PATH = os.path.join(DATA_DIR, "houses_data.csv") 
 
# Load once at startup 
try: 
    houses_df = pd.read_csv(CSV_PATH) 
except Exception as e: 
    print("Failed to load CSV:", e) 
    houses_df = pd.DataFrame() 
 
def apply_filters(min_price=None, max_price=None, zipcode=None, house_type=None): 
    df = houses_df.copy() 
 
    if min_price is not None: 
        df = df[df["price"] >= min_price] 
 
    if max_price is not None: 
        df = df[df["price"] <= max_price] 
 
    if zipcode: 
        df = df[df["zipcode"] == zipcode] 
 
    if house_type: 
        df = df[df["house_type"].str.lower() == house_type.lower()] 
 
    return df.head(20).to_dict(orient="records")