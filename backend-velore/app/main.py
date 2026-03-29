from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.analytics import router as analytics_router
from app.api.admin import router as admin_router
from app.api.auth import router as auth_router
from app.api.browse import router as browse_router
from app.api.library import router as library_router
from app.api.profile import router as profile_router
from app.api.user import router as user_router
from app.api.watch import router as watch_router
from app.core.config import settings
from app.db.database import Base, engine
from app.ml.predict import warm_prediction_service
from app.models import PasswordResetToken, User, WatchSession  # noqa: F401
from app.services.auth_service import ensure_admin_user


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    from app.db.database import SessionLocal

    db = SessionLocal()
    try:
        ensure_admin_user(db)
    finally:
        db.close()
    warm_prediction_service()
    yield


app = FastAPI(
    title="Web Series Retention Prediction System",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(user_router, prefix="/user", tags=["user"])
app.include_router(browse_router)
app.include_router(watch_router)
app.include_router(library_router)
app.include_router(analytics_router)
app.include_router(profile_router)
app.include_router(admin_router)


@app.get("/")
def healthcheck():
    return {"status": "ok", "message": "Retention prediction API is running"}
