import pytest

from app.core.config import settings
from app.db.database import SessionLocal
from app.models.user import User
from app.models.watch_session import WatchSession


def test_direct_prediction_endpoint(client, auth_headers):
    response = client.post(
        "/predict-retention",
        headers=auth_headers,
        json={
            "watch_time_minutes": 35,
            "total_duration_minutes": 48,
            "pause_count": 1,
            "skip_count": 0,
            "click_count": 4,
            "binge_sessions_last_7d": 2,
            "prior_completed_sessions": 5,
            "media_type": "tv",
        },
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["prediction"] in {"Retained", "Not Retained"}
    assert "confidence" in payload
    assert "feature_summary" in payload


def test_session_start_end_and_history_flow(client, auth_headers):
    start_response = client.post(
        "/start-session",
        headers=auth_headers,
        json={
            "tmdb_id": 111,
            "media_type": "tv",
            "title": "Signal Point",
            "poster_url": None,
            "total_duration_minutes": 50,
        },
    )
    assert start_response.status_code == 201
    session_id = start_response.json()["session"]["id"]

    complete_response = client.post(
        "/end-session",
        headers=auth_headers,
        json={
            "session_id": session_id,
            "watch_time_minutes": 32,
            "pause_count": 2,
            "skip_count": 1,
            "click_count": 5,
            "binge_sessions_last_7d": 3,
        },
    )
    assert complete_response.status_code == 200
    payload = complete_response.json()
    assert payload["result"]["prediction"] in {"Retained", "Not Retained"}
    assert payload["session"]["completed"] is True

    history_response = client.get("/watch-history", headers=auth_headers)
    assert history_response.status_code == 200
    history = history_response.json()["sessions"]
    assert len(history) >= 1
    assert history[0]["id"] == session_id


def test_profile_overview_normalizes_legacy_prediction_labels(client, auth_headers):
    start_response = client.post(
        "/start-session",
        headers=auth_headers,
        json={
            "tmdb_id": 222,
            "media_type": "tv",
            "title": "Legacy Label Session",
            "poster_url": None,
            "total_duration_minutes": 42,
        },
    )
    assert start_response.status_code == 201
    session_id = start_response.json()["session"]["id"]

    db = SessionLocal()
    try:
        session = db.query(WatchSession).filter(WatchSession.id == session_id).first()
        session.watch_time = 28
        session.pause_count = 1
        session.skip_count = 0
        session.click_count = 2
        session.watch_ratio = 28 / 42
        session.engagement_score = 61
        session.retention_probability = 0.73
        session.retention_label = "Will Continue"
        session.completed = True
        db.commit()
    finally:
        db.close()

    profile_response = client.get("/profile/overview", headers=auth_headers)
    assert profile_response.status_code == 200
    payload = profile_response.json()
    assert payload["retained_sessions"] >= 1
    assert payload["recent_sessions"][0]["prediction"] == "Retained"


def test_forgot_password_hides_reset_code_by_default(client):
    email = "forgot-password@example.com"
    password = "supersecret123"

    response = client.post("/auth/register", json={"email": email, "password": password})
    assert response.status_code == 201

    forgot_response = client.post("/auth/forgot-password", json={"email": email})
    assert forgot_response.status_code == 200
    payload = forgot_response.json()
    assert payload["expires_in_minutes"] == 15
    assert payload["reset_code"] is None

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if user:
            db.delete(user)
            db.commit()
    finally:
        db.close()


def test_forgot_password_can_expose_demo_code_when_enabled(client):
    email = "forgot-password-demo@example.com"
    password = "supersecret123"

    response = client.post("/auth/register", json={"email": email, "password": password})
    assert response.status_code == 201

    previous = settings.expose_reset_code
    settings.expose_reset_code = True
    try:
        forgot_response = client.post("/auth/forgot-password", json={"email": email})
        assert forgot_response.status_code == 200
        payload = forgot_response.json()
        assert payload["reset_code"] is not None
        assert len(payload["reset_code"]) == 6
    finally:
        settings.expose_reset_code = previous

        db = SessionLocal()
        try:
            user = db.query(User).filter(User.email == email).first()
            if user:
                db.delete(user)
                db.commit()
        finally:
            db.close()


def test_admin_login_requires_explicit_admin_access_request(client):
    if not settings.admin_password:
        pytest.skip("Admin auto-create is disabled in this environment.")

    response = client.post(
        "/auth/login",
        json={
            "email": settings.admin_email,
            "password": settings.admin_password,
        },
    )

    assert response.status_code == 403
    assert response.json()["detail"] == "Admin login requires explicit admin access selection."


def test_admin_login_succeeds_when_admin_access_requested(client):
    if not settings.admin_password:
        pytest.skip("Admin auto-create is disabled in this environment.")

    response = client.post(
        "/auth/login",
        json={
            "email": settings.admin_email,
            "password": settings.admin_password,
            "admin_access_requested": True,
        },
    )

    assert response.status_code == 200
    assert response.json()["user"]["is_admin"] is True
