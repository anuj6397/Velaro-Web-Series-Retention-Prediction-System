from __future__ import annotations

import asyncio
import time
from collections.abc import Callable
from typing import Any

import httpx

from app.core.config import settings
from app.schemas.browse import HomeResponse, MediaDetail, MediaItem, MediaSection


FALLBACK_ITEMS = [
    {
        "tmdb_id": 900001,
        "media_type": "tv",
        "title": "Midnight Protocol",
        "overview": "A covert analyst uncovers a live conspiracy hidden inside a global streaming feed.",
        "poster_url": "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80",
        "backdrop_url": "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1600&q=80",
        "release_date": "2025-09-18",
        "rating": 8.7,
        "preview_url": None,
        "genres": ["Thriller", "Drama"],
        "duration_minutes": 420,
    },
    {
        "tmdb_id": 900002,
        "media_type": "movie",
        "title": "Solar Drift",
        "overview": "A damaged research crew races through deep space while their ship AI rewrites mission rules.",
        "poster_url": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
        "backdrop_url": "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1600&q=80",
        "release_date": "2024-11-02",
        "rating": 7.9,
        "preview_url": None,
        "genres": ["Sci-Fi", "Adventure"],
        "duration_minutes": 126,
    },
]

_CACHE: dict[str, tuple[float, Any]] = {}
_CACHE_LOCK = asyncio.Lock()


def _cache_key(path: str, params: dict[str, Any] | None = None) -> str:
    ordered = "&".join(f"{key}={value}" for key, value in sorted((params or {}).items()))
    return f"{path}?{ordered}"


async def _cached(key: str, builder: Callable[[], Any]):
    async with _CACHE_LOCK:
        cached = _CACHE.get(key)
        if cached and cached[0] > time.monotonic():
            return cached[1]

    value = await builder()
    async with _CACHE_LOCK:
        _CACHE[key] = (time.monotonic() + settings.tmdb_cache_ttl_seconds, value)
    return value


def _image(path: str | None, base_url: str) -> str | None:
    return f"{base_url}{path}" if path else None


def _youtube_embed_url(videos: list[dict[str, Any]]) -> str | None:
    for preferred_type in ("Trailer", "Teaser", "Clip"):
        for item in videos:
            if item.get("site") == "YouTube" and item.get("type") == preferred_type and item.get("key"):
                return f"https://www.youtube.com/embed/{item['key']}?rel=0"
    return None


def _normalize_item(item: dict[str, Any], fallback: str, preview_url: str | None = None) -> MediaItem:
    return MediaItem(
        tmdb_id=item["id"],
        media_type=item.get("media_type") or fallback,
        title=item.get("title") or item.get("name") or "Untitled",
        overview=item.get("overview") or "No synopsis available.",
        poster_url=_image(item.get("poster_path"), settings.poster_base_url),
        backdrop_url=_image(item.get("backdrop_path"), settings.image_base_url),
        preview_url=preview_url,
        release_date=item.get("release_date") or item.get("first_air_date"),
        rating=item.get("vote_average"),
    )


def _fallback_media_item(item: dict[str, Any]) -> MediaItem:
    return MediaItem(
        tmdb_id=item["tmdb_id"],
        media_type=item["media_type"],
        title=item["title"],
        overview=item["overview"],
        poster_url=item["poster_url"],
        backdrop_url=item["backdrop_url"],
        preview_url=item.get("preview_url"),
        release_date=item["release_date"],
        rating=item["rating"],
    )


def _fallback_detail(media_type: str, tmdb_id: int) -> MediaDetail:
    item = next((entry for entry in FALLBACK_ITEMS if entry["tmdb_id"] == tmdb_id and entry["media_type"] == media_type), FALLBACK_ITEMS[0])
    return MediaDetail(
        tmdb_id=item["tmdb_id"],
        media_type=item["media_type"],
        title=item["title"],
        overview=item["overview"],
        poster_url=item["poster_url"],
        backdrop_url=item["backdrop_url"],
        preview_url=item.get("preview_url"),
        release_date=item["release_date"],
        rating=item["rating"],
        genres=item["genres"],
        duration_minutes=item["duration_minutes"],
        seasons=1 if item["media_type"] == "tv" else None,
        episode_count=8 if item["media_type"] == "tv" else None,
        tagline="Fallback catalog active",
    )


async def _request(path: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
    if not settings.tmdb_api_key:
        raise ValueError("TMDB API key is missing")

    async def builder():
        query = {"api_key": settings.tmdb_api_key, "language": "en-US"}
        if params:
            query.update(params)
        async with httpx.AsyncClient(timeout=20, follow_redirects=True) as client:
            response = await client.get(f"{settings.tmdb_base_url}{path}", params=query, headers={"accept": "application/json"})
            response.raise_for_status()
            return response.json()

    return await _cached(_cache_key(path, params), builder)


async def _request_list(path: str, page: int = 1) -> list[dict[str, Any]]:
    payload = await _request(path, {"page": page})
    return payload.get("results", [])


def _dedupe_items(items: list[MediaItem]) -> list[MediaItem]:
    seen: set[tuple[str, int]] = set()
    deduped: list[MediaItem] = []
    for item in items:
        key = (item.media_type, item.tmdb_id)
        if key in seen:
            continue
        seen.add(key)
        deduped.append(item)
    return deduped


async def fetch_home_sections() -> HomeResponse:
    try:
        movies = [_normalize_item(item, "movie") for item in await _request_list("/movie/top_rated")]
        series = [_normalize_item(item, "tv") for item in await _request_list("/tv/top_rated")]
        sections = [
            MediaSection(key="top-movies", title="Top Movies", items=_dedupe_items(movies)[:12]),
            MediaSection(key="top-series", title="Top Web Series", items=_dedupe_items(series)[:12]),
        ]
        featured = sections[1].items[0] if sections[1].items else (sections[0].items[0] if sections[0].items else None)
        return HomeResponse(featured=featured, sections=sections)
    except Exception:
        return HomeResponse(
            featured=_fallback_media_item(FALLBACK_ITEMS[0]),
            sections=[MediaSection(key="featured", title="Featured picks", items=[_fallback_media_item(item) for item in FALLBACK_ITEMS])],
        )


async def fetch_media_collection(media_type: str, page: int = 1) -> list[MediaItem]:
    normalized = "tv" if media_type == "tv" else "movie"
    try:
        path = "/tv/top_rated" if normalized == "tv" else "/movie/top_rated"
        return _dedupe_items([_normalize_item(item, normalized) for item in await _request_list(path, page)])[:20]
    except Exception:
        return [_fallback_media_item(item) for item in FALLBACK_ITEMS if item["media_type"] == normalized]


async def search_media(query: str, page: int = 1) -> list[MediaItem]:
    try:
        payload = await _request("/search/multi", {"query": query, "page": page, "include_adult": "false"})
        items = []
        for item in payload.get("results", []):
            media_type = item.get("media_type")
            if media_type in {"movie", "tv"}:
                items.append(_normalize_item(item, media_type))
        return _dedupe_items(items)
    except Exception:
        lowered = query.lower()
        return [_fallback_media_item(item) for item in FALLBACK_ITEMS if lowered in item["title"].lower()]


async def fetch_media_detail(media_type: str, tmdb_id: int) -> MediaDetail:
    try:
        normalized = "tv" if media_type == "tv" else "movie"
        detail = await _request(f"/{normalized}/{tmdb_id}")
        videos = await _request(f"/{normalized}/{tmdb_id}/videos")
        runtime = detail.get("runtime")
        if normalized == "tv":
            episode_runtime = detail.get("episode_run_time") or [45]
            duration_minutes = int((episode_runtime[0] or 45) * max(detail.get("number_of_episodes", 8), 1))
        else:
            duration_minutes = int(runtime or 120)
        return MediaDetail(
            **_normalize_item(detail, normalized, preview_url=_youtube_embed_url(videos.get("results", []))).model_dump(),
            genres=[genre["name"] for genre in detail.get("genres", [])],
            duration_minutes=duration_minutes,
            seasons=detail.get("number_of_seasons"),
            episode_count=detail.get("number_of_episodes"),
            tagline=detail.get("tagline"),
        )
    except Exception:
        return _fallback_detail(media_type, tmdb_id)


async def fetch_recommendations(media_type: str, tmdb_id: int) -> list[MediaItem]:
    try:
        normalized = "tv" if media_type == "tv" else "movie"
        payload = await _request(f"/{normalized}/{tmdb_id}/recommendations")
        return _dedupe_items([_normalize_item(item, normalized) for item in payload.get("results", [])])[:12]
    except Exception:
        return [_fallback_media_item(item) for item in FALLBACK_ITEMS if item["tmdb_id"] != tmdb_id]
