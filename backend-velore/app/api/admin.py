from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.admin import AdminOverview
from app.services.admin_service import get_admin_overview
from app.services.auth_service import get_current_admin

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview", response_model=AdminOverview)
def overview(db: Session = Depends(get_db), _: object = Depends(get_current_admin)):
    return get_admin_overview(db)
