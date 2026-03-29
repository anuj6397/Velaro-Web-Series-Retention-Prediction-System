import uuid

import pytest
from fastapi.testclient import TestClient

from app.db.database import Base, SessionLocal, engine
from app.main import app
from app.models.password_reset_token import PasswordResetToken
from app.models.user import User
from app.models.watch_session import WatchSession


@pytest.fixture(scope="session", autouse=True)
def prepare_database():
    Base.metadata.create_all(bind=engine)


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def auth_headers(client):
    email = f"test-{uuid.uuid4().hex[:8]}@example.com"
    password = "supersecret123"

    response = client.post("/auth/register", json={"email": email, "password": password})
    assert response.status_code == 201

    login_response = client.post("/auth/login", json={"email": email, "password": password})
    assert login_response.status_code == 200
    token = login_response.json()["access_token"]

    try:
        yield {"Authorization": f"Bearer {token}"}
    finally:
        db = SessionLocal()
        try:
            user = db.query(User).filter(User.email == email).first()
            if user:
                db.query(WatchSession).filter(WatchSession.user_id == user.id).delete()
                db.query(PasswordResetToken).filter(PasswordResetToken.user_id == user.id).delete()
                db.delete(user)
                db.commit()
        finally:
            db.close()
