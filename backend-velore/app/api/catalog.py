from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.catalog import CatalogItemRead, WatchActionResponse
from app.services.auth_service import get_current_user
from app.services.catalog_service import get_catalog
from app.services.prediction_service import watch_content_and_predict

router = APIRouter(prefix="/catalog", tags=["catalog"])


@router.get("", response_model=list[CatalogItemRead])
def list_catalog(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return get_catalog(db)


@router.post("/{content_id}/watch", response_model=WatchActionResponse, status_code=status.HTTP_201_CREATED)
def watch_content(content_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        return watch_content_and_predict(db, current_user, content_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
