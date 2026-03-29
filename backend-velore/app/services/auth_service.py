from datetime import UTC, datetime, timedelta
from secrets import randbelow

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token, get_password_hash, verify_password
from app.db.database import get_db
from app.models.password_reset_token import PasswordResetToken
from app.models.user import User
from app.schemas.user import TokenResponse, UserCreate, UserRead
from app.services.admin_service import is_admin_email

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def serialize_user(user: User) -> UserRead:
    return UserRead.model_validate(
        {
            "id": user.id,
            "email": user.email,
            "created_at": user.created_at,
            "is_admin": is_admin_email(user.email),
        }
    )


def ensure_admin_user(db: Session) -> None:
    if not settings.admin_password:
        return

    admin_email = settings.admin_email.strip().lower()
    existing_user = db.query(User).filter(User.email == admin_email).first()
    if existing_user:
        return

    user = User(email=admin_email, hashed_password=get_password_hash(settings.admin_password))
    db.add(user)
    db.commit()


def create_user(db: Session, payload: UserCreate) -> User:
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise ValueError("Email is already registered")

    user = User(email=payload.email, hashed_password=get_password_hash(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> TokenResponse | None:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.hashed_password):
        return None

    access_token = create_access_token(user.id)
    return TokenResponse(access_token=access_token, user=serialize_user(user))


def create_password_reset_token(db: Session, email: str) -> tuple[str, int]:
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise ValueError("No account exists for this email")

    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user.id,
        PasswordResetToken.used_at.is_(None),
    ).update({PasswordResetToken.used_at: datetime.now(UTC).replace(tzinfo=None)}, synchronize_session=False)

    expires_in_minutes = 15
    reset_code = f"{randbelow(1_000_000):06d}"
    reset_token = PasswordResetToken(
        user_id=user.id,
        token=reset_code,
        expires_at=datetime.now(UTC).replace(tzinfo=None) + timedelta(minutes=expires_in_minutes),
    )
    db.add(reset_token)
    db.commit()
    return reset_code, expires_in_minutes


def reset_password_with_code(db: Session, email: str, reset_code: str, new_password: str) -> None:
    user = db.query(User).filter(User.email == email).first()
    if not user:
        raise ValueError("No account exists for this email")

    token = (
        db.query(PasswordResetToken)
        .filter(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.token == reset_code,
            PasswordResetToken.used_at.is_(None),
        )
        .order_by(PasswordResetToken.created_at.desc())
        .first()
    )
    if not token:
        raise ValueError("Invalid reset code")

    if token.expires_at.replace(tzinfo=UTC) < datetime.now(UTC):
        raise ValueError("Reset code has expired")

    user.hashed_password = get_password_hash(new_password)
    token.used_at = datetime.now(UTC).replace(tzinfo=None)
    db.commit()


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        subject = payload.get("sub")
        if subject is None:
            raise credentials_exception
    except JWTError as exc:
        raise credentials_exception from exc

    user = db.query(User).filter(User.id == int(subject)).first()
    if user is None:
        raise credentials_exception
    return user


def get_current_admin(current_user: User = Depends(get_current_user)) -> User:
    if not is_admin_email(current_user.email):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )
    return current_user
