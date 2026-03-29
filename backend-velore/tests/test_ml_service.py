from app.ml.predict import load_metrics_bundle, predict_retention, warm_prediction_service


def test_model_bundle_loads_and_predicts():
    model_bundle, metrics_bundle = warm_prediction_service()

    assert model_bundle["model_name"]
    assert metrics_bundle["selected_model"]

    prediction = predict_retention(
        {
            "watch_time_minutes": 44,
            "total_duration_minutes": 52,
            "pause_count": 1,
            "skip_count": 0,
            "click_count": 7,
            "binge_sessions_last_7d": 3,
            "prior_completed_sessions": 9,
            "session_hour": 21,
            "media_type": "tv",
        }
    )

    assert prediction["prediction"] in {"Retained", "Not Retained"}
    assert 0 <= prediction["confidence"] <= 1
    assert load_metrics_bundle()["holdout_metrics"]["roc_auc"] > 0
