from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PredictionRequest(BaseModel):
    watch_time: float = Field(gt=0, le=500)
    episodes_watched: int = Field(ge=1, le=200)
    genre: str = Field(min_length=2, max_length=50)
    engagement_score: float = Field(ge=0, le=100)


class PredictionResponse(BaseModel):
    id: int
    watch_time: float
    episodes_watched: int
    genre: str
    engagement_score: float
    retained_probability: float
    predicted_label: str
    model_name: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
