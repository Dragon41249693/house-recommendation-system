# 🏠 Premium House Recommendation System

A state-of-the-art house recommendation platform featuring a **User Web App**, a dedicated **Landlord Portal**, and a comprehensive **Admin Moderation Dashboard**. Built with a focus on "Ocean Teal" & "Warm Stone" aesthetics, quantum-inspired matching algorithms, and real-time engagement tracking.

---

## ✨ Key Features

### 👤 For Users
- **AI-Driven Recommendations**: Personalized property matches based on budget, location, and specifications.
- **Interactive House Cards**: High-fidelity property cards with instant "Save" functionality and verification badges.
- **Quantum Match Modal**: Detailed property insights including room-by-room media, AI-generated descriptions, and direct inquiry forms.
- **Responsive Navigation**: Animated mega-menus for "About" and "Concierge" services across all devices.

### 🏢 For Landlords
- **Professional Property Manager**: Multi-step upload process for High-Resolution images and mandatory Legal Documentation.
- **Engagement Analytics**: Real-time "Who Viewed My Property" metrics totaling views across the entire portfolio.
- **Lead Management System**: Dedicated inbox for tenant inquiries with full contact details (Email/Phone) and automated reply workflows.
- **Notification Center**: Instant alerts for listing approvals, rejections, and new tenant queries.

### 🛡️ For Administrators
- **Moderation Engine**: Holistic review platform for pending listings, legal documents, and room-specific media (Kitchen, Bedroom, Bathroom).
- **User Governance**: Role-based access control, active/inactive state toggles, and landlord verification status management.
- **Operational Stats**: Global overview of total users, listings, and pending reports.

---

## 🚀 Tech Stack

- **Frontend**: React.js, TailwindCSS (Vanilla Hybrid), Framer Motion, Lucide React, Axios.
- **Backend**: FastAPI (Python), SQLAlchemy, Pydantic, Uvicorn.
- **Recommender Engine**: NLP-based text similarity & Vectorized feature matching.
- **Database**: SQLite (SQLAlchemy ORM).
- **State Management**: React Context API & Persistent LocalStorage.

---

## 🛠️ Project Structure

```bash
├── backend/            # FastAPI Server (Port 8000)
│   ├── app/            # Core logic, Models, Routes, Schemas
│   ├── data/           # Pre-processed feature vectors & sample CSVs
│   └── scripts/        # Migration and DB management tools
├── house-frontend/     # Main User & Landlord Application (Port 5173)
├── house-admin/        # Administrative Control Panel (Port 5174)
└── pictures/           # Sample property assets
```

---

## 🏁 Quick Start

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### 2. Frontend Setup (Web App)
```bash
cd house-frontend
npm install
npm run dev
```

### 3. Admin Panel Setup
```bash
cd house-admin
npm install
npm run dev
```

---

## 🎨 Theme & Design
The system adheres to a **"Warm Stone & Gold"** and **"Ocean Teal"** design language:
- **Primary**: `#0d9488` (Teal) / `#a88a6d` (Gold)
- **Background**: `#f5f5f4` (Stone) / `#ffffff` (White)
- **Contrast**: `#1c1917` (Deep Stone)

---

## 📜 License
© 2026 DreamHome Ground Recommender. All Rights Reserved.
Designed for modern real estate excellence.
