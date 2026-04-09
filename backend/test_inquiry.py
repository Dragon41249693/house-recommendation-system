import requests

inquiry_data = {
    "house_id": "house_1",
    "name": "Test User",
    "email": "test@example.com",
    "phone": "1234567890",
    "message": "Is this still available?"
}

try:
    response = requests.post("http://127.0.0.1:8000/inquiries", json=inquiry_data)
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
