from app.models.user import User
from app.models.watch_session import WatchSession
from app.schemas.profile import ProfileOverview
from app.services.watch_service import _session_to_schema, normalize_retention_label


def get_profile_overview(db, user: User) -> ProfileOverview:
    sessions = (
        db.query(WatchSession)
        .filter(WatchSession.user_id == user.id)
        .order_by(WatchSession.updated_at.desc())
        .all()
    )
    completed = [session for session in sessions if session.completed and session.retention_probability is not None]
    retained = [session for session in completed if normalize_retention_label(session.retention_label) == "Retained"]
    average_confidence = round(sum(session.retention_probability for session in completed) / len(completed), 4) if completed else 0.0

    return ProfileOverview(
        email=user.email,
        total_sessions=len(sessions),
        completed_sessions=len(completed),
        retained_sessions=len(retained),
        average_confidence=average_confidence,
        recent_sessions=[_session_to_schema(session) for session in sessions[:6]],
    )
