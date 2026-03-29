from collections import defaultdict

from app.ml.predict import load_metrics_bundle
from app.models.watch_session import WatchSession
from app.schemas.analytics import AnalyticsOverview, AnalyticsSource, AnalyticsStat, ModelComparisonItem, ModelMetric, TrendPoint
from app.services.watch_service import normalize_retention_label


def get_analytics_overview(db, user_id: int) -> AnalyticsOverview:
    sessions = (
        db.query(WatchSession)
        .filter(WatchSession.user_id == user_id)
        .order_by(WatchSession.updated_at.desc())
        .all()
    )
    completed = [session for session in sessions if session.completed and session.retention_probability is not None]
    retained = [session for session in completed if normalize_retention_label(session.retention_label) == "Retained"]

    average_watch_ratio = round(sum(session.watch_ratio for session in completed) / len(completed), 4) if completed else 0.0
    average_confidence = round(sum(session.retention_probability for session in completed) / len(completed), 4) if completed else 0.0

    stats = [
        AnalyticsStat(label="Total Sessions", value=str(len(sessions)), helper="Playback sessions started by the current user"),
        AnalyticsStat(label="Completed Sessions", value=str(len(completed)), helper="Sessions that reached final prediction"),
        AnalyticsStat(label="Retained", value=str(len(retained)), helper="Sessions predicted to return within 48 hours"),
        AnalyticsStat(label="Avg Watch Ratio", value=f"{average_watch_ratio * 100:.1f}%", helper="Share of title watched per completed session"),
        AnalyticsStat(label="Avg Confidence", value=f"{average_confidence * 100:.1f}%", helper="Mean model confidence on completed sessions"),
    ]

    grouped: dict[str, dict[str, int]] = defaultdict(lambda: {"sessions": 0, "retained": 0})
    for session in reversed(sessions[-7:]):
        label = session.updated_at.strftime("%d %b")
        grouped[label]["sessions"] += 1
        if normalize_retention_label(session.retention_label) == "Retained":
            grouped[label]["retained"] += 1

    metrics_bundle = load_metrics_bundle()
    holdout_metrics = ModelMetric.model_validate(metrics_bundle["holdout_metrics"])
    comparison = [ModelComparisonItem.model_validate(item) for item in metrics_bundle["model_comparison"]]

    data_sources = [
        AnalyticsSource(
            label="Live session analytics",
            value=f"{len(sessions)} tracked sessions",
            helper="Aggregated from the watch_sessions table for the signed-in user.",
        ),
        AnalyticsSource(
            label="Training dataset",
            value=f"{metrics_bundle['dataset_rows']} historical rows",
            helper=f"Loaded from {metrics_bundle.get('dataset_name', 'historical_watch_sessions.csv')} at backend startup.",
        ),
        AnalyticsSource(
            label="Decision threshold",
            value=f"{metrics_bundle['prediction_threshold'] * 100:.1f}%",
            helper="Selected during training from the train split using the best F1 threshold, not a hard-coded 50%.",
        ),
    ]

    return AnalyticsOverview(
        stats=stats,
        trend=[TrendPoint(label=label, sessions=data["sessions"], retained=data["retained"]) for label, data in grouped.items()],
        holdout_metrics=holdout_metrics,
        selected_model=metrics_bundle["selected_model"],
        model_comparison=comparison,
        data_sources=data_sources,
        dataset_rows=metrics_bundle["dataset_rows"],
        positive_rate=metrics_bundle["positive_rate"],
        prediction_threshold=metrics_bundle["prediction_threshold"],
        label_definition=metrics_bundle["label_definition"],
    )
