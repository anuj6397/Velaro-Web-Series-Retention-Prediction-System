# Backend Overview

FastAPI backend for the Velora retention platform.

## Main responsibilities

- authentication
- TMDB-backed browse endpoints with in-memory response caching
- watch session lifecycle
- retention prediction using a startup-loaded scikit-learn model
- analytics and profile summaries

## Key files

- App entry: [main.py](/d:/Velora/backend-velore/app/main.py)
- Config: [config.py](/d:/Velora/backend-velore/app/core/config.py)
- Database: [database.py](/d:/Velora/backend-velore/app/db/database.py)
- Features: [features.py](/d:/Velora/backend-velore/app/ml/features.py)
- Training: [train.py](/d:/Velora/backend-velore/app/ml/train.py)
- Prediction: [predict.py](/d:/Velora/backend-velore/app/ml/predict.py)
- Session service: [watch_service.py](/d:/Velora/backend-velore/app/services/watch_service.py)

## Run locally

```powershell
cd D:\Velora\backend-velore
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Default local configuration

```env
DATABASE_URL=sqlite:///D:/Velora/backend-velore/velora.db
NODE_ENV=development
JWT_SECRET=change-this-in-production
JWT_EXPIRES_IN=7d
TMDB_API_KEY=your_tmdb_key
ADMIN_EMAIL=admin@velora.com
ADMIN_PASSWORD=Admin@12345
```

## Admin access

- Admin login URL: `http://localhost:5173/admin/login`
- Default admin email: `admin@velora.com`
- Default admin password: `Admin@12345`
- Override credentials through `.env` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`

## Training dataset

The app trains from:

- [historical_watch_sessions.csv](/d:/Velora/backend-velore/data/historical_watch_sessions.csv)

Target column:

- `continued_next_episode_48h`

Raw inputs used for feature engineering:

- `watch_time_minutes`
- `total_duration_minutes`
- `pause_count`
- `skip_count`
- `click_count`
- `binge_sessions_last_7d`
- `prior_completed_sessions`
- `session_hour`
- `media_type`

## API endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /user/me`
- `GET /browse/home`
- `GET /browse/movies`
- `GET /browse/series`
- `GET /browse/search`
- `GET /browse/details/{media_type}/{tmdb_id}`
- `GET /browse/recommended/{media_type}/{tmdb_id}`
- `POST /start-session`
- `POST /end-session`
- `POST /predict-retention`
- `GET /watch-history`
- `GET /analytics/overview`
- `GET /profile/overview`

## Tests

```powershell
cd D:\Velora\backend-velore
.\venv\Scripts\python.exe -m pytest tests
```
