from sqlalchemy.orm import Session

from app.ml.predict import load_prediction_artifacts, predict_retention
from app.models.content import ContentItem
from app.models.history import PredictionHistory
from app.models.user import User
from app.models.watch_event import WatchEvent
from app.schemas.catalog import WatchActionResponse, WatchPredictionRead
from app.schemas.prediction import PredictionRequest


def create_prediction(db: Session, user: User, payload: PredictionRequest) -> PredictionHistory:
    artifacts = load_prediction_artifacts()
    prediction = predict_retention(artifacts, payload.model_dump())

    history_entry = PredictionHistory(
        user_id=user.id,
        watch_time=payload.watch_time,
        episodes_watched=payload.episodes_watched,
        genre=payload.genre,
        engagement_score=payload.engagement_score,
        retained_probability=prediction["retained_probability"],
        predicted_label=prediction["predicted_label"],
        model_name=prediction["model_name"],
    )
    db.add(history_entry)
    db.commit()
    db.refresh(history_entry)
    return history_entry


def _build_history_item(entry: PredictionHistory, content: ContentItem) -> WatchPredictionRead:
    return WatchPredictionRead(
        id=entry.id,
        title=content.title,
        content_type=content.content_type,
        genre=content.genre,
        poster_url=content.poster_url,
        watch_time=entry.watch_time,
        episodes_watched=entry.episodes_watched,
        engagement_score=entry.engagement_score,
        retained_probability=entry.retained_probability,
        predicted_label=entry.predicted_label,
        model_name=entry.model_name,
        created_at=entry.created_at,
    )


def watch_content_and_predict(db: Session, user: User, content_id: int) -> WatchActionResponse:
    content = db.query(ContentItem).filter(ContentItem.id == content_id).first()
    if not content:
        raise ValueError("Selected title was not found")

    payload = {
        "watch_time": content.duration_hours,
        "episodes_watched": content.episodes,
        "genre": content.genre,
        "engagement_score": content.engagement_score,
    }

    artifacts = load_prediction_artifacts()
    prediction = predict_retention(artifacts, payload)

    history_entry = PredictionHistory(
        user_id=user.id,
        watch_time=content.duration_hours,
        episodes_watched=content.episodes,
        genre=content.genre,
        engagement_score=content.engagement_score,
        retained_probability=prediction["retained_probability"],
        predicted_label=prediction["predicted_label"],
        model_name=prediction["model_name"],
    )
    db.add(history_entry)
    db.flush()

    watch_event = WatchEvent(
        user_id=user.id,
        content_id=content.id,
        prediction_id=history_entry.id,
    )
    db.add(watch_event)
    db.commit()

    history = get_prediction_history(db, user.id)
    latest_prediction = next(item for item in history if item.id == history_entry.id)
    return WatchActionResponse(prediction=latest_prediction, history=history)


def get_prediction_history(db: Session, user_id: int) -> list[WatchPredictionRead]:
    rows = (
        db.query(PredictionHistory, ContentItem)
        .join(WatchEvent, WatchEvent.prediction_id == PredictionHistory.id)
        .join(ContentItem, ContentItem.id == WatchEvent.content_id)
        .filter(PredictionHistory.user_id == user_id)
        .order_by(PredictionHistory.created_at.desc())
        .all()
    )
    return [_build_history_item(entry, content) for entry, content in rows]
