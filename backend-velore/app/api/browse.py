from fastapi import APIRouter, Depends, Query

from app.schemas.browse import HomeResponse, MediaDetail, MediaItem
from app.services.auth_service import get_current_user
from app.services.tmdb_service import (
    fetch_home_sections,
    fetch_media_collection,
    fetch_media_detail,
    fetch_recommendations,
    search_media,
)

router = APIRouter(prefix="/browse", tags=["browse"])


@router.get("/home", response_model=HomeResponse)
async def home(_: object = Depends(get_current_user)):
    return await fetch_home_sections()


@router.get("/movies", response_model=list[MediaItem])
async def movies(page: int = Query(default=1, ge=1), _: object = Depends(get_current_user)):
    return await fetch_media_collection("movie", page)


@router.get("/series", response_model=list[MediaItem])
async def series(page: int = Query(default=1, ge=1), _: object = Depends(get_current_user)):
    return await fetch_media_collection("tv", page)


@router.get("/search", response_model=list[MediaItem])
async def search(query: str = Query(min_length=1), page: int = Query(default=1, ge=1), _: object = Depends(get_current_user)):
    return await search_media(query, page)


@router.get("/details/{media_type}/{tmdb_id}", response_model=MediaDetail)
async def detail(media_type: str, tmdb_id: int, _: object = Depends(get_current_user)):
    return await fetch_media_detail(media_type, tmdb_id)


@router.get("/recommended/{media_type}/{tmdb_id}", response_model=list[MediaItem])
async def recommended(media_type: str, tmdb_id: int, _: object = Depends(get_current_user)):
    return await fetch_recommendations(media_type, tmdb_id)
