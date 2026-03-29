from __future__ import annotations

from collections.abc import Mapping
from datetime import UTC, datetime

import joblib
import pandas as pd

from app.core.config import settings
from app.ml.features import calculate_features
from app.ml.train import ensure_trained_artifacts


_MODEL_BUNDLE: dict | None = None
_METRICS_BUNDLE: dict | None = None


def load_model_bundle(force_reload: bool = False) -> dict:
    global _MODEL_BUNDLE
    if _MODEL_BUNDLE is None or force_reload:
        ensure_trained_artifacts()
        _MODEL_BUNDLE = joblib.load(settings.model_path)
    return _MODEL_BUNDLE


def load_metrics_bundle(force_reload: bool = False) -> dict:
    global _METRICS_BUNDLE
    if _METRICS_BUNDLE is None or force_reload:
        ensure_trained_artifacts()
        _METRICS_BUNDLE = joblib.load(settings.metrics_path)
    return _METRICS_BUNDLE


def warm_prediction_service() -> tuple[dict, dict]:
    return load_model_bundle(), load_metrics_bundle()


def predict_retention(record: Mapping[str, object]) -> dict:
    bundle = load_model_bundle()
    feature_frame = calculate_features(pd.DataFrame([dict(record)]))
    probability = float(bundle["model"].predict_proba(feature_frame)[0][1])
    threshold = float(bundle.get("prediction_threshold", 0.5))
    label = "Retained" if probability >= threshold else "Not Retained"

    return {
        "prediction": label,
        "confidence": round(probability, 4),
        "model_name": bundle["model_name"],
        "evaluated_at": datetime.now(UTC).isoformat(),
        "feature_summary": {
            "watch_ratio": round(float(feature_frame.iloc[0]["watch_ratio"]), 4),
            "engagement_index": round(float(feature_frame.iloc[0]["engagement_index"]), 4),
            "pause_rate": round(float(feature_frame.iloc[0]["pause_rate"]), 4),
            "skip_rate": round(float(feature_frame.iloc[0]["skip_rate"]), 4),
        },
    }
