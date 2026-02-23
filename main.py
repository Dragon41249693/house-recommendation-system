import sys
import os
import uvicorn

# Ensure the backend directory is in the path
project_root = os.path.dirname(os.path.abspath(__file__))
backend_path = os.path.join(project_root, "backend")

if os.path.exists(backend_path):
    sys.path.insert(0, backend_path)

if __name__ == "__main__":
    try:
        # Import the FastAPI app from backend/app/main.py
        from app.main import app
        print("--- DreamHome Community Backend Starting ---")
        print(f"Listening on http://127.0.0.1:8000")
        uvicorn.run(app, host="127.0.0.1", port=8000)
    except ImportError as e:
        print(f"FAILED TO START BACKEND: {e}")
        print("Make sure you have 'backend/app/main.py' in the current directory.")