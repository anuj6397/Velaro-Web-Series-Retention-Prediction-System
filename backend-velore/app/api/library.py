from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.library import MyListCreate, MyListRead
from app.services.auth_service import get_current_user
from app.services.library_service import add_to_my_list, list_saved_titles, remove_from_my_list

router = APIRouter(prefix="/my-list", tags=["my-list"])


@router.get("", response_model=list[MyListRead])
def get_my_list(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return list_saved_titles(db, current_user.id)


@router.post("", response_model=MyListRead, status_code=status.HTTP_201_CREATED)
def create_my_list_item(payload: MyListCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    return add_to_my_list(db, current_user.id, payload)


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_list_item(item_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    try:
        remove_from_my_list(db, current_user.id, item_id)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
