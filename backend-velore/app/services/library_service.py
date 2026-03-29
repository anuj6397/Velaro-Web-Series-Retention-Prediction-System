from sqlalchemy.orm import Session

from app.models.my_list import MyListItem
from app.schemas.library import MyListCreate


def list_saved_titles(db: Session, user_id: int) -> list[MyListItem]:
    return db.query(MyListItem).filter(MyListItem.user_id == user_id).order_by(MyListItem.added_at.desc()).all()


def add_to_my_list(db: Session, user_id: int, payload: MyListCreate) -> MyListItem:
    existing = (
        db.query(MyListItem)
        .filter(
            MyListItem.user_id == user_id,
            MyListItem.tmdb_id == payload.tmdb_id,
            MyListItem.media_type == payload.media_type,
        )
        .first()
    )
    if existing:
        return existing

    item = MyListItem(user_id=user_id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def remove_from_my_list(db: Session, user_id: int, item_id: int) -> None:
    item = db.query(MyListItem).filter(MyListItem.id == item_id, MyListItem.user_id == user_id).first()
    if not item:
        raise ValueError("Saved title not found")
    db.delete(item)
    db.commit()
