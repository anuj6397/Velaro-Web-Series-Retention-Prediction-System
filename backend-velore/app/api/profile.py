from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.profile import ProfileOverview
from app.services.auth_service import get_current_user
from app.services.profile_service import get_profile_overview

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/overview", response_model=ProfileOverview)
def overview(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return get_profile_overview(db, current_user)
