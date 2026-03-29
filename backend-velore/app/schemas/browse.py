from pydantic import BaseModel, Field


class MediaItem(BaseModel):
    tmdb_id: int
    media_type: str
    title: str
    overview: str
    poster_url: str | None = None
    backdrop_url: str | None = None
    preview_url: str | None = None
    release_date: str | None = None
    rating: float | None = None


class MediaSection(BaseModel):
    key: str
    title: str
    items: list[MediaItem]


class HomeResponse(BaseModel):
    featured: MediaItem | None
    sections: list[MediaSection]


class MediaDetail(MediaItem):
    genres: list[str] = Field(default_factory=list)
    duration_minutes: int
    seasons: int | None = None
    episode_count: int | None = None
    tagline: str | None = None
