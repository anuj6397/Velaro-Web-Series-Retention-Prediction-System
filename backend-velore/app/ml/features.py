from __future__ import annotations

from datetime import datetime

import numpy as np
import pandas as pd


RAW_TRAINING_COLUMNS = [
    "watch_time_minutes",
    "total_duration_minutes",
    "pause_count",
    "skip_count",
    "click_count",
    "binge_sessions_last_7d",
    "prior_completed_sessions",
    "session_hour",
    "media_type",
]
TARGET_COLUMN = "continued_next_episode_48h"
NUMERIC_FEATURES = [
    "watch_time_minutes",
    "total_duration_minutes",
    "pause_count",
    "skip_count",
    "click_count",
    "binge_sessions_last_7d",
    "prior_completed_sessions",
    "session_hour",
    "watch_ratio",
    "completion_gap_minutes",
    "pause_rate",
    "skip_rate",
    "interaction_intensity",
    "engagement_index",
    "completion_squared",
    "friction_index",
    "loyalty_index",
]
CATEGORICAL_FEATURES = ["media_type", "watch_window"]


def _watch_window(session_hour: int) -> str:
    if 5 <= session_hour < 12:
        return "morning"
    if 12 <= session_hour < 17:
        return "afternoon"
    if 17 <= session_hour < 23:
        return "evening"
    return "late_night"


def calculate_features(data: pd.DataFrame | list[dict] | dict) -> pd.DataFrame:
    frame = pd.DataFrame(data if isinstance(data, list) else [data] if isinstance(data, dict) else data).copy()
    required_columns = set(RAW_TRAINING_COLUMNS)
    missing = sorted(required_columns - set(frame.columns))
    if missing:
        raise ValueError(f"Missing feature inputs: {', '.join(missing)}")

    total_duration = frame["total_duration_minutes"].clip(lower=1)
    watch_time = frame["watch_time_minutes"].clip(lower=0)
    safe_watch_time = watch_time.clip(lower=1)
    session_hour = frame["session_hour"].fillna(20).astype(int)

    frame["watch_ratio"] = (watch_time / total_duration).clip(upper=1.0)
    frame["completion_gap_minutes"] = (total_duration - watch_time).clip(lower=0)
    frame["pause_rate"] = frame["pause_count"] / safe_watch_time
    frame["skip_rate"] = frame["skip_count"] / safe_watch_time
    frame["interaction_intensity"] = frame["click_count"] / safe_watch_time
    frame["engagement_index"] = (
        (frame["watch_ratio"] * 100)
        + (frame["click_count"] * 0.8)
        + (frame["binge_sessions_last_7d"] * 1.4)
        + (frame["prior_completed_sessions"] * 0.25)
        - (frame["pause_count"] * 2.0)
        - (frame["skip_count"] * 3.2)
    ).clip(lower=0, upper=100)
    frame["completion_squared"] = frame["watch_ratio"] ** 2
    frame["friction_index"] = (
        (frame["pause_count"] * 1.6) + (frame["skip_count"] * 2.6)
    ) / safe_watch_time
    frame["loyalty_index"] = np.log1p(frame["binge_sessions_last_7d"] + frame["prior_completed_sessions"])
    frame["watch_window"] = session_hour.map(_watch_window)
    frame["session_hour"] = session_hour
    frame["media_type"] = frame["media_type"].fillna("tv").replace({"series": "tv"}).astype(str)

    return frame[NUMERIC_FEATURES + CATEGORICAL_FEATURES]


def session_payload_to_record(
    *,
    watch_time_minutes: float,
    total_duration_minutes: float,
    pause_count: int,
    skip_count: int,
    click_count: int,
    binge_sessions_last_7d: int,
    prior_completed_sessions: int,
    media_type: str,
    started_at: datetime,
) -> dict:
    return {
        "watch_time_minutes": watch_time_minutes,
        "total_duration_minutes": total_duration_minutes,
        "pause_count": pause_count,
        "skip_count": skip_count,
        "click_count": click_count,
        "binge_sessions_last_7d": binge_sessions_last_7d,
        "prior_completed_sessions": prior_completed_sessions,
        "session_hour": started_at.hour,
        "media_type": media_type,
    }
