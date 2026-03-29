from datetime import datetime

from sqlalchemy import DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


class WatchEvent(Base):
    __tablename__ = "watch_events"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), nullable=False, index=True)
    content_id: Mapped[int] = mapped_column(ForeignKey("content_items.id"), nullable=False, index=True)
    prediction_id: Mapped[int] = mapped_column(ForeignKey("prediction_history.id"), nullable=False, index=True)
    watched_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="watch_events")
    content = relationship("ContentItem", back_populates="watch_events")
    prediction = relationship("PredictionHistory", back_populates="watch_event")
