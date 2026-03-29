from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class FeatureSummary(BaseModel):
    watch_ratio: float = Field(ge=0, le=1)
    engagement_index: float = Field(ge=0, le=100)
    pause_rate: float = Field(ge=0)
    skip_rate: float = Field(ge=0)


class RetentionPredictionResponse(BaseModel):
    prediction: Literal["Retained", "Not Retained"]
    confidence: float = Field(ge=0, le=1)
    model_name: str
    evaluated_at: datetime
    feature_summary: FeatureSummary


class SessionStartRequest(BaseModel):
    tmdb_id: int
    media_type: Literal["movie", "tv"]
    title: str = Field(min_length=1, max_length=255)
    poster_url: str | None = Field(default=None, max_length=500)
    total_duration_minutes: float = Field(gt=1)


class SessionEndRequest(BaseModel):
    session_id: int
    watch_time_minutes: float = Field(ge=0)
    pause_count: int = Field(ge=0)
    skip_count: int = Field(ge=0)
    click_count: int = Field(ge=0)
    binge_sessions_last_7d: int = Field(ge=0)


class DirectPredictionRequest(BaseModel):
    watch_time_minutes: float = Field(ge=0)
    total_duration_minutes: float = Field(gt=1)
    pause_count: int = Field(ge=0)
    skip_count: int = Field(ge=0)
    click_count: int = Field(ge=0)
    binge_sessions_last_7d: int = Field(ge=0)
    prior_completed_sessions: int = Field(ge=0)
    media_type: Literal["movie", "tv"]
    session_started_at: datetime | None = None


class WatchSessionRead(BaseModel):
    id: int
    tmdb_id: int
    media_type: str
    title: str
    poster_url: str | None = None
    total_duration_minutes: float
    watch_time_minutes: float
    pause_count: int
    skip_count: int
    click_count: int
    binge_sessions_last_7d: int
    prior_completed_sessions: int
    watch_ratio: float
    engagement_index: float
    prediction: Literal["Retained", "Not Retained"] | None = None
    confidence: float | None = None
    completed: bool
    started_at: datetime
    updated_at: datetime


class SessionStartResponse(BaseModel):
    session: WatchSessionRead


class SessionCompletionResponse(BaseModel):
    session: WatchSessionRead
    result: RetentionPredictionResponse


class HistoryResponse(BaseModel):
    sessions: list[WatchSessionRead]

    model_config = ConfigDict(from_attributes=True)
