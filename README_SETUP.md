# House Recommendation System Setup

## Status: 🚀 Fully Functional

The backend and frontend are now set up and integrated.

### 1. Backend (`backend/`)
- **Server**: FastAPI running on `http://localhost:8000`.
- **Docs**: [http://localhost:8000/docs](http://localhost:8000/docs).
- **Data**: 535 houses loaded with images and text features.
- **Features**:
    - `GET /houses`: List and filter houses.
    - `GET /houses?description=...`: Recommend houses based on text similarity.
    - `POST /houses/upload`: Upload new house listings (Image + Data).

### 2. Frontend (`house-frontend/`)
- **URL**: [http://localhost:5173](http://localhost:5173).
- **Tech**: React + Vite + TailwindCSS.
- **Pages**:
    - **Home**: Search bar for recommendations, Price filters, Grid view.
    - **Upload**: Form to upload new houses.

### 3. Usage
1.  **Frontend**: Open [http://localhost:5173](http://localhost:5173) in your browser.
2.  **Search**: Type "cozy 2 bedroom" or "modern luxury" to see recommendations.
3.  **Upload**: Click "List Property" to add your own house.
