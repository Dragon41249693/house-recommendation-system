import requests
import os

url_login = "http://127.0.0.1:8000/login"
url_validate = "http://127.0.0.1:8000/ai/validate-room"

credentials = {
    "email": "admin@dreamhome.com",
    "password": "admin123"
}

try:
    login_res = requests.post(url_login, data=credentials)
    if login_res.status_code != 200:
        print(f"Login Failed: {login_res.status_code}")
        print(login_res.text)
        exit(1)
    
    token = login_res.json()["access_token"]
    print("Login successful")
    
    # Get an image
    images_dir = "backend/data/images"
    files = os.listdir(images_dir)
    img_path = os.path.join(images_dir, files[0])
    print(f"Testing validation with {img_path}")
    
    with open(img_path, "rb") as f:
        headers = {"Authorization": f"Bearer {token}"}
        data = {"expected_type": "Bedroom"}
        val_res = requests.post(url_validate, files={"image": f}, data=data, headers=headers)
        print(f"Status Code: {val_res.status_code}")
        print(f"Response: {val_res.text}")

except Exception as e:
    print(f"ERROR: {e}")
