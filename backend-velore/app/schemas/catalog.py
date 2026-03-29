from datetime import datetime

from pydantic import BaseModel, ConfigDict


class CatalogItemRead(BaseModel):
    id: int
    slug: str
    title: str
    content_type: str
    genre: str
    episodes: int
    duration_hours: float
    engagement_score: float
    poster_url: str
    hero_tag: str
    synopsis: str

    model_config = ConfigDict(from_attributes=True)


class WatchPredictionRead(BaseModel):
    id: int
    title: str
    content_type: str
    genre: str
    poster_url: str
    watch_time: float
    episodes_watched: int
    engagement_score: float
    retained_probability: float
    predicted_label: str
    model_name: str
    created_at: datetime


class WatchActionResponse(BaseModel):
    prediction: WatchPredictionRead
    history: list[WatchPredictionRead]
