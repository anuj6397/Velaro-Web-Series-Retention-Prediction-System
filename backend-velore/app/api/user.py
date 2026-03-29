from fastapi import APIRouter, Depends

from app.schemas.user import UserRead
from app.services.auth_service import get_current_user, serialize_user

router = APIRouter()


@router.get("/me", response_model=UserRead)
def me(current_user=Depends(get_current_user)):
    return serialize_user(current_user)
