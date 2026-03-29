from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.catalog import WatchPredictionRead
from app.services.auth_service import get_current_user
from app.services.prediction_service import get_prediction_history

router = APIRouter()


@router.post("/predict")
def predict(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Direct prediction is disabled. Watch a movie or series from the catalog first.",
    )


@router.get("/history", response_model=list[WatchPredictionRead])
def history(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return get_prediction_history(db, current_user.id)
