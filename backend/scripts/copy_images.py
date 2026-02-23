import os
import shutil

DATASET_IMAGES = r"C:\Users\user\Documents\House_recommender\Dataset\Grouped_Images"
BACKEND_IMAGES = r"C:\Users\user\Documents\House_recommender\backend\data\images"

if not os.path.exists(BACKEND_IMAGES):
    os.makedirs(BACKEND_IMAGES)

def copy_images():
    print(f"Copying images from {DATASET_IMAGES} to {BACKEND_IMAGES}...")
    
    count = 0
    for item in os.listdir(DATASET_IMAGES):
        source_dir = os.path.join(DATASET_IMAGES, item)
        if os.path.isdir(source_dir):
            # item is likely "house_1", "house_2" etc.
            house_id = item
            
            # Find frontal.jpg
            frontal = os.path.join(source_dir, "frontal.jpg")
            if os.path.exists(frontal):
                dest = os.path.join(BACKEND_IMAGES, f"{house_id}.jpg")
                shutil.copy2(frontal, dest)
                count += 1
                if count % 100 == 0:
                    print(f"Copied {count} images...")
            else:
                # Try finding any jpg
                files = os.listdir(source_dir)
                jpgs = [f for f in files if f.endswith(".jpg") or f.endswith(".png")]
                if jpgs:
                    shutil.copy2(os.path.join(source_dir, jpgs[0]), os.path.join(BACKEND_IMAGES, f"{house_id}.jpg"))
                    count += 1
    
    print(f"🎉 Copied {count} images successfully!")

if __name__ == "__main__":
    copy_images()
