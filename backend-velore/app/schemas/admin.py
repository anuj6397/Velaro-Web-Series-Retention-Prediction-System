from datetime import datetime

from pydantic import BaseModel, Field


class AdminStat(BaseModel):
    label: str
    value: str
    helper: str


class AdminTrendPoint(BaseModel):
    label: str
    sessions: int = Field(ge=0)
    watch_time_minutes: float = Field(ge=0)
    active_users: int = Field(ge=0)


class AdminUserActivity(BaseModel):
    user_id: int
    email: str
    is_admin: bool
    joined_at: datetime
    last_activity_at: datetime | None = None
    total_sessions: int = Field(ge=0)
    completed_sessions: int = Field(ge=0)
    retained_sessions: int = Field(ge=0)
    total_watch_time_minutes: float = Field(ge=0)
    average_watch_ratio: float = Field(ge=0, le=1)
    average_confidence: float = Field(ge=0, le=1)


class AdminRecentActivity(BaseModel):
    session_id: int
    user_email: str
    title: str
    media_type: str
    watch_time_minutes: float = Field(ge=0)
    prediction: str | None = None
    confidence: float | None = Field(default=None, ge=0, le=1)
    completed: bool
    happened_at: datetime


class AdminOverview(BaseModel):
    stats: list[AdminStat]
    trend: list[AdminTrendPoint]
    users: list[AdminUserActivity]
    recent_activity: list[AdminRecentActivity]
