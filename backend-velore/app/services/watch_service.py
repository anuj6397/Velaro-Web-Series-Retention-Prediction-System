from __future__ import annotations

from datetime import UTC, datetime

from sqlalchemy.orm import Session

from app.ml.features import session_payload_to_record
from app.ml.predict import predict_retention
from app.models.watch_session import WatchSession
from app.schemas.watch import (
    DirectPredictionRequest,
    RetentionPredictionResponse,
    SessionCompletionResponse,
    SessionEndRequest,
    SessionStartRequest,
    SessionStartResponse,
    WatchSessionRead,
)


def _naive_utc_now() -> datetime:
    return datetime.now(UTC).replace(tzinfo=None)


def normalize_retention_label(label: str | None) -> str | None:
    if label is None:
        return None

    normalized = label.strip().lower()
    if normalized in {"retained", "will continue", "continue", "continue watching"}:
        return "Retained"
    if normalized in {"not retained", "drop", "dropped", "will drop", "not continue"}:
        return "Not Retained"
    return None


def _session_to_schema(session: WatchSession) -> WatchSessionRead:
    return WatchSessionRead(
        id=session.id,
        tmdb_id=session.tmdb_id,
        media_type=session.media_type,
        title=session.title,
        poster_url=session.poster_url,
        total_duration_minutes=session.total_duration,
        watch_time_minutes=session.watch_time,
        pause_count=session.pause_count,
        skip_count=session.skip_count,
        click_count=session.click_count,
        binge_sessions_last_7d=int(round(session.binge_factor)),
        prior_completed_sessions=session.user_history,
        watch_ratio=session.watch_ratio,
        engagement_index=session.engagement_score,
        prediction=normalize_retention_label(session.retention_label),
        confidence=session.retention_probability,
        completed=session.completed,
        started_at=session.created_at.replace(tzinfo=UTC),
        updated_at=session.updated_at.replace(tzinfo=UTC),
    )


def start_session(db: Session, user_id: int, payload: SessionStartRequest) -> SessionStartResponse:
    prior_completed_sessions = (
        db.query(WatchSession)
        .filter(WatchSession.user_id == user_id, WatchSession.completed.is_(True))
        .count()
    )
    session = WatchSession(
        user_id=user_id,
        tmdb_id=payload.tmdb_id,
        media_type=payload.media_type,
        title=payload.title,
        poster_url=payload.poster_url,
        total_duration=payload.total_duration_minutes,
        user_history=prior_completed_sessions,
        click_count=0,
        binge_factor=0,
        engagement_score=0,
        watch_ratio=0,
        completed=False,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return SessionStartResponse(session=_session_to_schema(session))


def end_session(db: Session, user_id: int, payload: SessionEndRequest) -> SessionCompletionResponse:
    session = db.query(WatchSession).filter(WatchSession.id == payload.session_id, WatchSession.user_id == user_id).first()
    if not session:
        raise ValueError("Watch session not found")

    session.watch_time = min(payload.watch_time_minutes, session.total_duration)
    session.pause_count = payload.pause_count
    session.skip_count = payload.skip_count
    session.click_count = payload.click_count
    session.binge_factor = payload.binge_sessions_last_7d

    record = session_payload_to_record(
        watch_time_minutes=session.watch_time,
        total_duration_minutes=session.total_duration,
        pause_count=session.pause_count,
        skip_count=session.skip_count,
        click_count=session.click_count,
        binge_sessions_last_7d=int(round(session.binge_factor)),
        prior_completed_sessions=session.user_history,
        media_type=session.media_type,
        started_at=session.created_at,
    )
    result = predict_retention(record)

    session.watch_ratio = result["feature_summary"]["watch_ratio"]
    session.engagement_score = result["feature_summary"]["engagement_index"]
    session.retention_label = result["prediction"]
    session.retention_probability = result["confidence"]
    session.completed = True
    session.updated_at = _naive_utc_now()

    db.commit()
    db.refresh(session)

    return SessionCompletionResponse(
        session=_session_to_schema(session),
        result=RetentionPredictionResponse.model_validate(result),
    )


def predict_direct(payload: DirectPredictionRequest) -> RetentionPredictionResponse:
    record = session_payload_to_record(
        watch_time_minutes=payload.watch_time_minutes,
        total_duration_minutes=payload.total_duration_minutes,
        pause_count=payload.pause_count,
        skip_count=payload.skip_count,
        click_count=payload.click_count,
        binge_sessions_last_7d=payload.binge_sessions_last_7d,
        prior_completed_sessions=payload.prior_completed_sessions,
        media_type=payload.media_type,
        started_at=payload.session_started_at or _naive_utc_now(),
    )
    return RetentionPredictionResponse.model_validate(predict_retention(record))


def get_watch_history(db: Session, user_id: int) -> list[WatchSessionRead]:
    sessions = (
        db.query(WatchSession)
        .filter(WatchSession.user_id == user_id)
        .order_by(WatchSession.updated_at.desc())
        .limit(20)
        .all()
    )
    return [_session_to_schema(session) for session in sessions]
