import sys
import os
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app import recommender

try:
    print("Loading data...")
    recommender.load_data()
    print("Data loaded.")
    
    print("Testing recommendation...")
    results = recommender.recommend_houses("3 bedroom house", top_k=5)
    print(f"Found {len(results)} results")
    if results:
        print(f"First result: {results[0]['house_id']} score {results[0]['score']}")
except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
