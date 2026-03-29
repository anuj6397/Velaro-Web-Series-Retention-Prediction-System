from urllib.parse import urlsplit

import psycopg
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import get_password_hash
from app.db.database import Base, engine
from app.ml.predict import load_prediction_artifacts, predict_retention
from app.ml.train import ensure_trained_artifacts
from app.models import history, user  # noqa: F401
from app.models.history import PredictionHistory
from app.models.user import User

DEMO_EMAIL = "demo@velore.ai"
DEMO_PASSWORD = "Velore@123"

SAMPLE_INPUTS = [
    {"watch_time": 46.0, "episodes_watched": 5, "genre": "Thriller", "engagement_score": 76.0},
    {"watch_time": 18.0, "episodes_watched": 2, "genre": "Comedy", "engagement_score": 34.0},
    {"watch_time": 62.0, "episodes_watched": 8, "genre": "Sci-Fi", "engagement_score": 88.0},
]


def _admin_database_url() -> str:
    raw_url = settings.database_url.replace("postgresql+psycopg://", "postgresql://", 1)
    parts = urlsplit(raw_url)
    return f"{parts.scheme}://{parts.username}:{parts.password}@{parts.hostname}:{parts.port}/postgres"


def _target_database_name() -> str:
    return urlsplit(settings.database_url.replace("postgresql+psycopg://", "postgresql://", 1)).path.lstrip("/")


def ensure_database_exists() -> None:
    admin_url = _admin_database_url()
    database_name = _target_database_name()
    with psycopg.connect(admin_url, autocommit=True) as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (database_name,))
            exists = cur.fetchone()
            if not exists:
                cur.execute(f'CREATE DATABASE "{database_name}"')


def seed_demo_data() -> dict:
    ensure_database_exists()
    Base.metadata.create_all(bind=engine)
    ensure_trained_artifacts()

    artifacts = load_prediction_artifacts()
    summary: dict[str, int | str] = {"users": 0, "prediction_history": 0, "demo_email": DEMO_EMAIL}

    with Session(engine) as db:
        demo_user = db.query(User).filter(User.email == DEMO_EMAIL).first()
        if not demo_user:
            demo_user = User(email=DEMO_EMAIL, hashed_password=get_password_hash(DEMO_PASSWORD))
            db.add(demo_user)
            db.commit()
            db.refresh(demo_user)

        existing_predictions = (
            db.query(PredictionHistory).filter(PredictionHistory.user_id == demo_user.id).count()
        )
        if existing_predictions == 0:
            for payload in SAMPLE_INPUTS:
                prediction = predict_retention(artifacts, payload)
                db.add(
                    PredictionHistory(
                        user_id=demo_user.id,
                        watch_time=payload["watch_time"],
                        episodes_watched=payload["episodes_watched"],
                        genre=payload["genre"],
                        engagement_score=payload["engagement_score"],
                        retained_probability=prediction["retained_probability"],
                        predicted_label=prediction["predicted_label"],
                        model_name=prediction["model_name"],
                    )
                )
            db.commit()

        summary["users"] = db.query(User).count()
        summary["prediction_history"] = db.query(PredictionHistory).count()
        return summary


if __name__ == "__main__":
    result = seed_demo_data()
    print(result)
    print({"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
