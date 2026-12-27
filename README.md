# CivicEye — AI-Powered Road Damage Detection & Reporting Platform

**Detect. Report. Track. Improve Roads.**

![React](https://img.shields.io/badge/Frontend-React%2019%20%2B%20TypeScript-38bdf8?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-0ea5e9?style=flat-square)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-059669?style=flat-square)
![SQLAlchemy](https://img.shields.io/badge/Database-PostgreSQL%20%2F%20SQLite-336791?style=flat-square)
![YOLO](https://img.shields.io/badge/AI%2FML-YOLO%20%2B%20RDD2022-f59e0b?style=flat-square)
![Leaflet](https://img.shields.io/badge/Maps-Leaflet%20%2B%20OpenStreetMap-16a34a?style=flat-square)

CivicEye is a full-stack web application that enables citizens to report road damage with uploaded photos and GPS coordinates, and enables administrators to monitor, filter, map, and manage complaint statuses.

> **Transparency Note:** CivicEye is a citizen reporting and monitoring platform. Reports are **not** automatically submitted to government authorities unless an official integration is implemented. When trained YOLO weights (`ml/models/best.pt`) are not installed, the AI module operates in a **clearly labelled demo mode** and never generates fake predictions or misleading confidence scores.

---

## How to Open & Run This Website

Follow these simple steps to open CivicEye in your browser:

1. **Clone the repository** (skip if you already have the project folder):
   ```powershell
   git clone https://github.com/riyaing268/CivicEye.git
   cd CivicEye
   ```
2. **Start the Backend API (Terminal 1):**
   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements-dev.txt
   Copy-Item .env.example .env
   uvicorn app.main:app --reload --port 8000
   ```
   Wait until you see `Application startup complete.`
3. **Start the Frontend Website (Terminal 2 — open a new terminal):**
   ```powershell
   cd frontend
   npm install
   Copy-Item .env.example .env
   npm run dev
   ```
4. **Open the website in your browser:**
   - **Website:** `http://127.0.0.1:5173/` (you should see the green **API Online** badge in the top-right corner)
   - **API Health Check:** `http://127.0.0.1:8000/api/v1/health`
   - **Interactive API Docs (Swagger):** `http://127.0.0.1:8000/docs`
5. **Explore the pages:**
   - Click **`Register`** to create a citizen account and log in.
   - Open **`Report Damage`** (`/report`) to upload a road image, run AI detection, capture GPS location, and submit a report.
   - Open **`My Reports`** (`/my-reports`) and **`Map View`** (`/map`) to track your submitted reports and map pin.
   - *(Optional)* Create an admin account to access **`Admin Dashboard`** (`/admin`) and **`Manage Reports`** (`/admin/reports`):
     ```powershell
     cd backend
     .\.venv\Scripts\python.exe scripts/create_admin.py --name "Admin" --email admin@civiceye.local --password "ChangeThisStrongPass"
     ```
     Then log in with those credentials to filter reports and update statuses.

---

## Features

### Citizen Module
- Account registration and JWT-based login (public registration always creates `citizen` accounts).
- Upload or capture road images (`JPG`, `JPEG`, `PNG`, `WEBP`) with backend format, size, and Pillow integrity validation.
- Run modular AI road damage detection with SVG bounding box visualization when trained weights are loaded.
- Permission-based GPS coordinate capture with live **Leaflet + OpenStreetMap** pin preview.
- Submit reports, view personal history (`My Reports`), and track complaint status (`Pending`, `In Progress`, `Resolved`, `Rejected`).
- Dashboard displaying live database-backed report statistics.

### Admin Module
- Role-protected administrator dashboard (`Total`, `Pending`, `In Progress`, `Resolved`).
- Filter complaints by **status**, **damage category**, and **location / report ID**.
- Inspect uploaded images, GPS coordinates, detections, and full **Status History** audit trail.
- Update complaint statuses with persisted history.
- Interactive **Map View** plotting all reported locations color-coded by status.

### AI / ML Pipeline (RDD2022 + YOLO)
Target pavement damage classes from the **RDD2022** dataset:

| Class ID | Code | Damage Category |
|---|---|---|
| `0` | `D00` | Longitudinal Crack |
| `1` | `D10` | Transverse Crack |
| `2` | `D20` | Alligator Crack |
| `3` | `D40` | Pothole |

Includes standalone scripts for dataset exploration, Pascal VOC XML → normalized YOLO conversion, deterministic train/val/test splitting, model training, evaluation, and single-image inference.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router, Lucide Icons |
| **Maps** | Leaflet, OpenStreetMap |
| **Backend** | Python, FastAPI, Pydantic Settings, Uvicorn |
| **Database** | SQLAlchemy 2.x (SQLite default for local dev; PostgreSQL + PostGIS ready) |
| **Auth & Security** | `scrypt` password hashing (random salts + constant-time verify), PyJWT Bearer tokens, RBAC, HTTP security headers |
| **AI / ML** | YOLO (`ultralytics`), OpenCV, Pillow, RDD2022 |
| **Testing** | Pytest, FastAPI `TestClient` |
| **Deployment** | Docker, Nginx, Docker Compose |

---

## Database Schema

- **`users`** — `id`, `name`, `email` (unique), `password_hash`, `role`, `created_at`
- **`reports`** — `id`, `user_id` (FK), `image_url`, `latitude`, `longitude`, `damage_type`, `confidence`, `status`, `created_at`
- **`detections`** — `id`, `report_id` (FK), `class_name`, `confidence`, `bounding_box` (JSON)
- **`status_history`** — `id`, `report_id` (FK), `old_status`, `new_status`, `updated_at`

A single report can contain multiple detections and multiple status history entries.

---

## Key REST API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | Service health, DB connectivity, upload dir, and AI model status |
| `POST` | `/api/v1/auth/register` | Public | Register a citizen account |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and receive a Bearer JWT |
| `GET` | `/api/v1/auth/me` | Authenticated | Get current authenticated user |
| `POST` | `/api/v1/uploads/image` | Public | Validate and save an uploaded road image |
| `GET` | `/api/v1/detection/status` | Public | Check YOLO weights status / demo mode flag |
| `POST` | `/api/v1/detection/predict` | Public | Validate image and run modular YOLO detector |
| `POST` | `/api/v1/reports` | Citizen/Admin | Submit a new road damage report |
| `GET` | `/api/v1/reports/my` | Citizen/Admin | List current user's reports |
| `GET` | `/api/v1/reports/my/stats` | Citizen/Admin | Current user's report counts |
| `GET` | `/api/v1/reports/{id}` | Owner/Admin | Fetch a single report with detections & history |
| `GET` | `/api/v1/reports` | Admin | List/filter all submitted reports |
| `GET` | `/api/v1/reports/stats/admin` | Admin | Global complaint statistics |
| `PATCH` | `/api/v1/reports/{id}/status` | Admin | Update report status and log history |

Interactive Swagger documentation is available at `http://127.0.0.1:8000/docs` when the backend is running.

---

## Project Structure

```text
CivicEye/
├── frontend/          # React + TypeScript + Vite + Tailwind CSS + Leaflet
│   ├── Dockerfile
│   ├── nginx.conf
│   └── src/
│       ├── components/   # Navbar, AppShell, LocationMap, BoundingBoxPreview, etc.
│       ├── context/      # AuthContext (JWT session handling)
│       ├── data/         # Static UI definitions & RDD2022 class descriptions
│       ├── pages/        # Landing, Login, Register, Dashboards, Report, Map
│       └── services/     # Typed REST API client
├── backend/           # FastAPI REST API
│   ├── Dockerfile
│   ├── scripts/
│   │   └── create_admin.py
│   ├── tests/            # Automated pytest suite
│   └── app/
│       ├── api/          # Deps, versioned router & endpoints
│       ├── core/         # Config, logging, exceptions, security
│       ├── db/           # SQLAlchemy Base & session management
│       ├── models/       # User, Report, Detection, StatusHistory
│       ├── schemas/      # Pydantic request/response schemas
│       └── services/     # Upload validation & modular YOLO detector
├── ml/                # RDD2022 dataset exploration, preprocessing & YOLO scripts
│   ├── data.yaml
│   ├── requirements.txt
│   ├── README.md
│   └── scripts/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Setup & Execution

### Prerequisites
- **Node.js** 18+ and **npm**
- **Python** 3.11+ (tested with Python 3.14)
- **Git**

### 1. Backend (FastAPI)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

- Health Check: `http://127.0.0.1:8000/api/v1/health`
- Swagger UI: `http://127.0.0.1:8000/docs`

### 2. Create an Admin Account

Public registration always assigns the `citizen` role. Create an administrator account locally via:

```powershell
cd backend
.\.venv\Scripts\python.exe scripts/create_admin.py --name "Admin" --email admin@civiceye.local --password "ChangeThisStrongPass"
```

### 3. Frontend (React + TypeScript + Vite)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

- App URL: `http://127.0.0.1:5173/`

---

## Testing & Verification

```powershell
# Backend automated test suite (15 tests)
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Frontend TypeScript check & production build
cd frontend
npm run build
```

---

## Docker Compose Deployment (PostgreSQL + PostGIS)

1. Set strong `POSTGRES_PASSWORD` and `SECRET_KEY` environment variables (never commit real secrets).
2. Build and start all services:
   ```powershell
   docker compose up --build
   ```
- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:8000/api/v1/health`

---

## Integrating a Trained YOLO Model

See [ml/README.md](ml/README.md) for full instructions on downloading RDD2022, running exploration & VOC→YOLO conversion, training, and evaluating. Once trained:
1. Place your weights at `ml/models/best.pt`.
2. Install `ultralytics` in `backend/.venv`.
3. Restart the backend — CivicEye automatically switches from labelled demo mode to real inference.

---

## Security Highlights

- Memory-hard **`scrypt`** password hashing with per-user random salts and constant-time comparison.
- Signed **JWT** authentication with role-based access control (`citizen` vs `admin`).
- Strict upload validation (extension allow-list, MIME check, byte size limit, Pillow image integrity check, UUID filenames).
- HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Environment variables isolated in `.env` (ignored by Git); templates provided in `.env.example`.

---

## License

Developed as a portfolio / academic AI & Data Science project.
