import requests

try:
    response = requests.get("http://127.0.0.1:8000/houses")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Total results: {len(data)}")
    if data:
        print("First result keys:", data[0].keys())
        print("First result ID:", data[0].get('id'))
        print("First result HouseID:", data[0].get('house_id'))
except Exception as e:
    print(f"Error: {e}")
