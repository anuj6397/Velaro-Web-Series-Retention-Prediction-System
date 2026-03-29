from datetime import datetime

from pydantic import BaseModel, ConfigDict


class MyListCreate(BaseModel):
    tmdb_id: int
    media_type: str
    title: str
    poster_url: str | None = None
    backdrop_url: str | None = None
    overview: str = ""
    release_date: str | None = None


class MyListRead(MyListCreate):
    id: int
    added_at: datetime

    model_config = ConfigDict(from_attributes=True)
