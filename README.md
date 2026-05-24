# Academic Monitor — AI-Based Student Academic Monitoring & Early Warning System

A full-stack Progressive Web App (PWA) for monitoring student performance, attendance, behavior, and AI-powered early warning predictions.

## Architecture

```
CAPSTONE/
├── frontend/          React + Vite + Tailwind + PWA (port 5173)
├── backend/           Node.js + Express + MongoDB (port 5000)
├── ai-service/        Python FastAPI + scikit-learn (port 8000)
└── docker-compose.yml Full stack deployment
```

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, Vite, Tailwind CSS, Redux Toolkit, Recharts, PWA |
| Backend | Node.js, Express, Mongoose, JWT, bcrypt |
| Database | MongoDB |
| AI/ML | FastAPI, scikit-learn (Random Forest), pandas, numpy |
| DevOps | Docker, docker-compose |

## Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+ with pip
- **MongoDB** 6+ (local or Docker)

## Quick Start (Localhost)

### 1. Install dependencies

```bash
# Root (concurrently for dev)
npm install

# Backend
cd backend && npm install && cd ..

# Frontend
cd frontend && npm install && cd ..

# AI service (Python)
cd ai-service
pip install -r requirements.txt
python train_model.py
cd ..
```

### 2. Configure environment

```bash
# Backend — copy and edit if needed
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

### 3. Start MongoDB

Ensure MongoDB is running on `mongodb://localhost:27017`, or use Docker:

```bash
docker run -d -p 27017:27017 --name academic-monitor-db mongo:7
```

### 4. Seed the database

```bash
cd backend
npm run seed
cd ..
```

### 5. Run all services

**Option A — All at once (from root):**
```bash
npm run dev
```

**Option B — Separate terminals:**

```bash
# Terminal 1: AI Service
cd ai-service
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2: Backend
cd backend
npm run dev

# Terminal 3: Frontend
cd frontend
npm run dev
```

### 6. Open the app

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api/health
- **AI Service:** http://localhost:8000/health

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@school.edu | admin123 |
| Teacher | teacher@school.edu | teacher123 |
| Student | student@school.edu | student123 |
| Parent | parent@school.edu | parent123 |

## User Roles

- **Admin** — Manage users, departments, institution analytics, risk thresholds
- **Teacher** — Input grades/attendance, monitor students, receive AI alerts
- **Student** — View dashboard, grades, attendance, recommendations
- **Parent** — Monitor child performance, receive warnings

## Features

- JWT authentication with role-based access control
- Student CRUD with academic profiles
- Daily attendance logging and low-attendance detection
- Grade management with GPA computation
- AI early warning system (Random Forest ML model)
- Risk scoring: Low / Medium / High with intervention recommendations
- Notification center with email simulation
- PDF and CSV report generation
- Dark/light mode, responsive mobile-first UI
- PWA: offline caching, install prompt, service worker

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | User login |
| POST | /api/auth/register | User registration |
| GET | /api/students | List students |
| POST | /api/students/:id/predict | Run AI risk prediction |
| GET/POST | /api/attendance | Attendance records |
| GET/POST | /api/grades | Grade records |
| GET | /api/analytics/dashboard | Dashboard KPIs |
| GET | /api/analytics/ai-insights | AI insights |
| POST | /api/analytics/batch-predict | Batch ML prediction |
| GET | /api/notifications | Notifications |
| GET | /api/reports/export/csv | CSV export |

## AI Model

The ML model uses a **Random Forest Classifier** trained on attendance, GPA, behavior scores, and related features.

```bash
cd ai-service
python train_model.py   # Trains and saves model to models/
```

Prediction endpoints:
- `POST /predict` — Single student prediction
- `POST /predict/batch` — Batch predictions

## Docker Deployment

```bash
docker-compose up --build
```

Services:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- AI Service: http://localhost:8000
- MongoDB: localhost:27017

After containers start, seed the database:
```bash
docker exec -it academic-monitor-api node src/seed/seed.js
```

## Testing Instructions

1. **Login** — Use demo accounts above; verify role-based sidebar navigation
2. **Dashboard** — Confirm KPI cards, risk pie chart, student table load
3. **Students** — Search, add student (admin/teacher), run individual Predict
4. **Attendance** — Log attendance; verify status badges
5. **Grades** — Add grades; check grade trend chart
6. **AI Insights** — Click "Run Batch Prediction"; verify risk table updates
7. **Reports** — Export CSV; generate student PDF report
8. **Notifications** — View alerts; mark as read
9. **Settings** — Admin can update risk thresholds
10. **PWA** — Open DevTools → Application → Service Worker; test offline mode
11. **Responsive** — Resize browser; verify mobile sidebar toggle

## UI Screenshots (Descriptions)

1. **Login** — Gradient blue background, centered card with demo account hints
2. **Dashboard** — 4 KPI cards, risk distribution pie chart, student overview table
3. **Students** — Searchable table with risk badges and predict actions
4. **AI Insights** — Insight cards with severity borders, batch prediction button
5. **Analytics** — Grade and attendance bar charts, department risk table
6. **Mobile** — Collapsible sidebar, stacked cards, touch-friendly buttons

## Project Structure

```
backend/src/
├── config/         Database & env config
├── controllers/    Route handlers
├── middleware/     Auth, validation, errors
├── models/         Mongoose schemas
├── routes/         Express routes
├── services/       AI integration, metrics
└── seed/           Sample data seeder

frontend/src/
├── components/     Reusable UI components
├── pages/          Route pages
├── services/       API client
└── store/          Redux slices

ai-service/
├── data/           Training dataset (CSV)
├── models/         Saved ML model (.joblib)
├── main.py         FastAPI app
├── train_model.py  Model training script
└── preprocessing.py
```

## License

MIT — Capstone Project
