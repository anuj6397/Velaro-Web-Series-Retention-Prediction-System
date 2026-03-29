from sqlalchemy.orm import Session

from app.catalog import CATALOG_ITEMS
from app.models.content import ContentItem


def seed_catalog(db: Session) -> None:
    existing = db.query(ContentItem).count()
    if existing:
        return

    db.add_all(ContentItem(**item) for item in CATALOG_ITEMS)
    db.commit()


def get_catalog(db: Session) -> list[ContentItem]:
    return db.query(ContentItem).order_by(ContentItem.id.asc()).all()
