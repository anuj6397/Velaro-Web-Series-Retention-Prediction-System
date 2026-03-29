# Web Series Retention Prediction using an Ensemble ML Model

Production-style full-stack project for predicting whether a viewer will return to continue a title after the current session.

## What changed

- Replaced the old self-generated ML logic with a fixed historical training dataset at [historical_watch_sessions.csv](/d:/Velora/backend-velore/data/historical_watch_sessions.csv)
- Added one shared feature engineering path used by both training and inference
- Reduced the backend retention flow to one clean contract:
  - `POST /start-session`
  - `POST /end-session`
  - `POST /predict-retention`
  - `GET /watch-history`
- Rebuilt the React app around the same contract
- Added backend API tests, ML smoke tests, and a frontend watch-flow test
- Switched the default local setup to SQLite for zero-friction startup

## Architecture

### Frontend
- React + Vite + Tailwind CSS
- Auth state in [AuthContext.jsx](/d:/Velora/frontend-velore/src/context/AuthContext.jsx)
- Main pages:
  - [HomePage.jsx](/d:/Velora/frontend-velore/src/pages/HomePage/HomePage.jsx)
  - [DetailsPage.jsx](/d:/Velora/frontend-velore/src/pages/DetailsPage/DetailsPage.jsx)
  - [WatchPage.jsx](/d:/Velora/frontend-velore/src/pages/WatchPage/WatchPage.jsx)
  - [AnalyticsPage.jsx](/d:/Velora/frontend-velore/src/pages/AnalyticsPage/AnalyticsPage.jsx)
  - [ProfilePage.jsx](/d:/Velora/frontend-velore/src/pages/ProfilePage/ProfilePage.jsx)

### Backend
- FastAPI app entry: [main.py](/d:/Velora/backend-velore/app/main.py)
- Auth routes: [auth.py](/d:/Velora/backend-velore/app/api/auth.py)
- Browse routes: [browse.py](/d:/Velora/backend-velore/app/api/browse.py)
- Retention routes: [watch.py](/d:/Velora/backend-velore/app/api/watch.py)
- Shared feature engineering: [features.py](/d:/Velora/backend-velore/app/ml/features.py)
- Training pipeline: [train.py](/d:/Velora/backend-velore/app/ml/train.py)
- Runtime prediction service: [predict.py](/d:/Velora/backend-velore/app/ml/predict.py)

### ML flow
1. Historical watch-session records are loaded from `backend-velore/data/historical_watch_sessions.csv`
2. `calculate_features(...)` derives model-ready features from raw session telemetry
3. Three models are compared with `StratifiedKFold`:
   - Logistic Regression
   - Random Forest
   - Gradient Boosting
4. Best model is selected by ROC-AUC and saved to `backend-velore/artifacts`
5. FastAPI loads the saved model once at startup and serves predictions

## API contract

### Start session
`POST /start-session`

```json
{
  "tmdb_id": 111,
  "media_type": "tv",
  "title": "Signal Point",
  "poster_url": null,
  "total_duration_minutes": 50
}
```

### End session
`POST /end-session`

```json
{
  "session_id": 21,
  "watch_time_minutes": 32,
  "pause_count": 2,
  "skip_count": 1,
  "click_count": 5,
  "binge_sessions_last_7d": 3
}
```

### Prediction response

```json
{
  "prediction": "Retained",
  "confidence": 0.78,
  "model_name": "Logistic Regression",
  "evaluated_at": "2026-03-28T00:10:00Z",
  "feature_summary": {
    "watch_ratio": 0.6,
    "engagement_index": 64.0,
    "pause_rate": 0.02,
    "skip_rate": 0.0
  }
}
```

## How to run

### Backend

```powershell
cd D:\Velora\backend-velore
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend URL: `http://127.0.0.1:8000`

Optional `.env`:

```env
DATABASE_URL=sqlite:///D:/Velora/backend-velore/velora.db
NODE_ENV=development
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
TMDB_API_KEY=your_tmdb_key
ADMIN_EMAIL=admin@velora.com
ADMIN_PASSWORD=replace-with-a-strong-admin-password
EXPOSE_RESET_CODE=false
```

If `TMDB_API_KEY` is missing, the app falls back to bundled demo titles.

### Admin login

- Admin page: `http://localhost:5173/admin/login`
- Admin account is only auto-created when `ADMIN_PASSWORD` is set in `backend-velore/.env`
- Configure `ADMIN_EMAIL` and `ADMIN_PASSWORD` explicitly before relying on admin login

### Frontend

```powershell
cd D:\Velora\frontend-velore
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

Optional frontend `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Verification

### Backend tests

```powershell
cd D:\Velora\backend-velore
.\venv\Scripts\python.exe -m pytest tests
```

### Frontend tests

```powershell
cd D:\Velora\frontend-velore
npm test
```

### Frontend production build

```powershell
cd D:\Velora\frontend-velore
npm run build
```

## Notes

- The included CSV is a sample historical telemetry dataset for local development and interview demos.
- The model no longer fabricates labels at runtime.
- Watch sessions are only created after the user presses the explicit start button in the watch lab.
