from pydantic import BaseModel, EmailStr

from app.schemas.watch import WatchSessionRead


class ProfileOverview(BaseModel):
    email: EmailStr
    total_sessions: int
    completed_sessions: int
    retained_sessions: int
    average_confidence: float
    recent_sessions: list[WatchSessionRead]
