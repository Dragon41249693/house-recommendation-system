import requests
import os

# Assume the backend is running on 127.0.0.1:8000
# We need a token. We can try to use a fake one or just see if we get 401/403/500/etc.
url = "http://127.0.0.1:8000/ai/validate-room"

# Get an image to upload
images_dir = "backend/data/images"
if not os.path.exists(images_dir):
    print("Images dir not found")
    exit(1)

files = os.listdir(images_dir)
if not files:
    print("No images to test")
    exit(1)

img_path = os.path.join(images_dir, files[0])
print(f"Testing validation with {img_path}")

with open(img_path, "rb") as f:
    files = {"image": f}
    data = {"expected_type": "Bedroom"}
    # Note: We are missing the Authorization header!
    # So we should expect a 401.
    try:
        response = requests.post(url, files=files, data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"CONNECTION ERROR: {e}")
