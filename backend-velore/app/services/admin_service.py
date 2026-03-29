from __future__ import annotations

from collections import defaultdict
from datetime import UTC, datetime, timedelta

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import User
from app.models.watch_session import WatchSession
from app.schemas.admin import (
    AdminOverview,
    AdminRecentActivity,
    AdminStat,
    AdminTrendPoint,
    AdminUserActivity,
)
from app.services.watch_service import normalize_retention_label


def is_admin_email(email: str) -> bool:
    return email.strip().lower() == settings.admin_email.strip().lower()


def get_admin_overview(db: Session) -> AdminOverview:
    users = db.query(User).order_by(User.created_at.asc()).all()
    viewer_users = [user for user in users if not is_admin_email(user.email)]
    viewer_ids = {user.id for user in viewer_users}

    sessions = db.query(WatchSession).order_by(WatchSession.updated_at.desc()).all()
    viewer_sessions = [session for session in sessions if session.user_id in viewer_ids]
    completed_sessions = [session for session in viewer_sessions if session.completed]
    retained_sessions = [
        session for session in completed_sessions if normalize_retention_label(session.retention_label) == "Retained"
    ]

    total_watch_time = round(sum(session.watch_time for session in viewer_sessions), 1)
    average_watch_ratio = (
        sum(session.watch_ratio for session in completed_sessions) / len(completed_sessions) if completed_sessions else 0.0
    )

    stats = [
        AdminStat(label="Total users", value=str(len(viewer_users)), helper="Registered viewer accounts across the platform."),
        AdminStat(label="Tracked sessions", value=str(len(viewer_sessions)), helper="All watch sessions started by viewer accounts."),
        AdminStat(
            label="Total watch time",
            value=f"{total_watch_time:.1f} min",
            helper="Combined watch time accumulated by all viewer accounts.",
        ),
        AdminStat(
            label="Retained outcomes",
            value=str(len(retained_sessions)),
            helper="Completed sessions predicted as retained.",
        ),
        AdminStat(
            label="Avg watch ratio",
            value=f"{average_watch_ratio * 100:.1f}%",
            helper="Mean completion ratio over all completed sessions.",
        ),
    ]

    trend_map: dict[str, dict[str, float | int | set[int]]] = defaultdict(
        lambda: {"sessions": 0, "watch_time_minutes": 0.0, "active_users": set()}
    )
    now = datetime.now(UTC).replace(tzinfo=None)
    for day_offset in range(6, -1, -1):
        day = (now - timedelta(days=day_offset))
        trend_map[day.strftime("%d %b")] = {"sessions": 0, "watch_time_minutes": 0.0, "active_users": set()}

    for session in viewer_sessions:
        label = session.updated_at.strftime("%d %b")
        if label not in trend_map:
            continue
        trend_map[label]["sessions"] += 1
        trend_map[label]["watch_time_minutes"] += session.watch_time
        trend_map[label]["active_users"].add(session.user_id)

    trend = [
        AdminTrendPoint(
            label=label,
            sessions=int(data["sessions"]),
            watch_time_minutes=round(float(data["watch_time_minutes"]), 1),
            active_users=len(data["active_users"]),
        )
        for label, data in trend_map.items()
    ]

    sessions_by_user: dict[int, list[WatchSession]] = defaultdict(list)
    for session in viewer_sessions:
        sessions_by_user[session.user_id].append(session)

    user_activity = []
    for user in viewer_users:
        user_sessions = sessions_by_user.get(user.id, [])
        user_completed = [session for session in user_sessions if session.completed]
        user_retained = [
            session for session in user_completed if normalize_retention_label(session.retention_label) == "Retained"
        ]
        average_confidence = (
            sum(session.retention_probability or 0 for session in user_completed) / len(user_completed)
            if user_completed
            else 0.0
        )
        average_ratio = (
            sum(session.watch_ratio for session in user_completed) / len(user_completed)
            if user_completed
            else 0.0
        )
        user_activity.append(
            AdminUserActivity(
                user_id=user.id,
                email=user.email,
                is_admin=is_admin_email(user.email),
                joined_at=user.created_at.replace(tzinfo=UTC),
                last_activity_at=user_sessions[0].updated_at.replace(tzinfo=UTC) if user_sessions else None,
                total_sessions=len(user_sessions),
                completed_sessions=len(user_completed),
                retained_sessions=len(user_retained),
                total_watch_time_minutes=round(sum(session.watch_time for session in user_sessions), 1),
                average_watch_ratio=round(average_ratio, 4),
                average_confidence=round(average_confidence, 4),
            )
        )

    recent_activity = [
        AdminRecentActivity(
            session_id=session.id,
            user_email=session.user.email,
            title=session.title,
            media_type=session.media_type,
            watch_time_minutes=round(session.watch_time, 1),
            prediction=normalize_retention_label(session.retention_label),
            confidence=session.retention_probability,
            completed=session.completed,
            happened_at=session.updated_at.replace(tzinfo=UTC),
        )
        for session in viewer_sessions[:12]
    ]

    return AdminOverview(
        stats=stats,
        trend=trend,
        users=sorted(user_activity, key=lambda item: item.total_watch_time_minutes, reverse=True),
        recent_activity=recent_activity,
    )
