import requests

try:
    response = requests.get("http://127.0.0.1:8000/houses")
    data = response.json()
    house_539 = next((h for h in data if h.get("house_id") == "house_539"), None)
    if house_539:
        print(f"Found house_539. ID: {house_539.get('id')}")
    else:
        print("house_539 not found in first 50 results.")
except Exception as e:
    print(f"Error: {e}")
