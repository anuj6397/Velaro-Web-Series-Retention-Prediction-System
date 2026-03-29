from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.watch import (
    DirectPredictionRequest,
    HistoryResponse,
    RetentionPredictionResponse,
    SessionCompletionResponse,
    SessionEndRequest,
    SessionStartRequest,
    SessionStartResponse,
)
from app.services.auth_service import get_current_user
from app.services.watch_service import end_session, get_watch_history, predict_direct, start_session

router = APIRouter(tags=["watch"])


@router.post("/start-session", response_model=SessionStartResponse, status_code=status.HTTP_201_CREATED)
def start(payload: SessionStartRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return start_session(db, current_user.id, payload)


@router.post("/end-session", response_model=SessionCompletionResponse)
def complete(payload: SessionEndRequest, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        return end_session(db, current_user.id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.post("/predict-retention", response_model=RetentionPredictionResponse)
def predict(payload: DirectPredictionRequest, _: object = Depends(get_current_user)):
    return predict_direct(payload)


@router.get("/watch-history", response_model=HistoryResponse)
def history(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return HistoryResponse(sessions=get_watch_history(db, current_user.id))
