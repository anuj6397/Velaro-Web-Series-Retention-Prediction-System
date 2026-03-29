import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.schemas.user import (
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    TokenResponse,
    UserCreate,
    UserLogin,
    UserRead,
)
from app.services.auth_service import (
    authenticate_user,
    create_password_reset_token,
    create_user,
    reset_password_with_code,
    serialize_user,
)
from app.services.admin_service import is_admin_email

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    try:
        user = create_user(db, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return serialize_user(user)


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    token_response = authenticate_user(db, payload.email, payload.password)
    if not token_response:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if token_response.user.is_admin and not payload.admin_access_requested:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin login requires explicit admin access selection.",
        )

    if payload.admin_access_requested and not is_admin_email(payload.email):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account does not have admin access.",
        )

    return token_response


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    try:
        reset_code, expires_in_minutes = create_password_reset_token(db, payload.email)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    logger.info("Password reset code generated for %s. Expires in %s minutes.", payload.email, expires_in_minutes)
    if settings.expose_reset_code:
        logger.info("Password reset demo code for %s: %s", payload.email, reset_code)
    return ForgotPasswordResponse(
        message="Reset code generated successfully. Check the configured delivery channel for the code.",
        reset_code=reset_code if settings.expose_reset_code else None,
        expires_in_minutes=expires_in_minutes,
    )


@router.post("/reset-password", status_code=status.HTTP_200_OK)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    try:
        reset_password_with_code(db, payload.email, payload.reset_code, payload.new_password)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    return {"message": "Password updated successfully"}
