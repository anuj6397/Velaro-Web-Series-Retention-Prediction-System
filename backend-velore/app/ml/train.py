from __future__ import annotations

from dataclasses import dataclass

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, precision_recall_curve, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import StratifiedKFold, cross_validate, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.core.config import settings
from app.ml.features import CATEGORICAL_FEATURES, NUMERIC_FEATURES, RAW_TRAINING_COLUMNS, TARGET_COLUMN, calculate_features


SCORING = {
    "accuracy": "accuracy",
    "precision": "precision",
    "recall": "recall",
    "f1": "f1",
    "roc_auc": "roc_auc",
}
LABEL_DEFINITION = "Retention label = user continued to the next episode or returned within 48 hours of the current session."


@dataclass(frozen=True)
class CandidateModel:
    name: str
    estimator: object


def build_preprocessor() -> ColumnTransformer:
    numeric_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ]
    )
    categorical_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer(
        transformers=[
            ("numeric", numeric_pipeline, NUMERIC_FEATURES),
            ("categorical", categorical_pipeline, CATEGORICAL_FEATURES),
        ]
    )


def load_training_dataset() -> pd.DataFrame:
    if not settings.dataset_path.exists():
        raise FileNotFoundError(f"Training dataset not found at {settings.dataset_path}")

    dataset = pd.read_csv(settings.dataset_path)
    missing = sorted((set(RAW_TRAINING_COLUMNS) | {TARGET_COLUMN}) - set(dataset.columns))
    if missing:
        raise ValueError(f"Dataset is missing columns: {', '.join(missing)}")
    return dataset.dropna(subset=[TARGET_COLUMN])


def _candidate_models() -> list[CandidateModel]:
    return [
        CandidateModel("Logistic Regression", LogisticRegression(max_iter=2000, class_weight="balanced")),
        CandidateModel(
            "Random Forest",
            RandomForestClassifier(
                n_estimators=320,
                max_depth=10,
                min_samples_leaf=3,
                class_weight="balanced",
                random_state=42,
            ),
        ),
        CandidateModel(
            "Gradient Boosting",
            GradientBoostingClassifier(
                n_estimators=220,
                learning_rate=0.05,
                max_depth=3,
                random_state=42,
            ),
        ),
    ]


def _pipeline(estimator: object) -> Pipeline:
    return Pipeline(
        steps=[
            ("preprocessor", build_preprocessor()),
            ("classifier", estimator),
        ]
    )


def _cross_validate_models(features: pd.DataFrame, target: pd.Series) -> tuple[str, list[dict]]:
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
    results: list[dict] = []

    for candidate in _candidate_models():
        scores = cross_validate(_pipeline(candidate.estimator), features, target, cv=cv, scoring=SCORING, n_jobs=None)
        results.append(
            {
                "model_name": candidate.name,
                "cv_accuracy": round(float(scores["test_accuracy"].mean()), 4),
                "cv_precision": round(float(scores["test_precision"].mean()), 4),
                "cv_recall": round(float(scores["test_recall"].mean()), 4),
                "cv_f1": round(float(scores["test_f1"].mean()), 4),
                "cv_roc_auc": round(float(scores["test_roc_auc"].mean()), 4),
            }
        )

    best = max(results, key=lambda item: (item["cv_roc_auc"], item["cv_f1"], item["cv_accuracy"]))
    return best["model_name"], results


def _best_threshold(y_true: pd.Series, probabilities: np.ndarray) -> float:
    precision, recall, thresholds = precision_recall_curve(y_true, probabilities)
    if len(thresholds) == 0:
        return 0.5

    f1_scores = (2 * precision[:-1] * recall[:-1]) / np.clip(precision[:-1] + recall[:-1], a_min=1e-9, a_max=None)
    best_index = int(np.argmax(f1_scores))
    return float(np.clip(thresholds[best_index], 0.3, 0.7))


def train_and_save_model() -> dict:
    dataset = load_training_dataset()
    features = calculate_features(dataset[RAW_TRAINING_COLUMNS])
    target = dataset[TARGET_COLUMN].astype(int)

    selected_model_name, comparison = _cross_validate_models(features, target)
    estimator = next(candidate.estimator for candidate in _candidate_models() if candidate.name == selected_model_name)

    x_train, x_test, y_train, y_test = train_test_split(
        features,
        target,
        test_size=0.2,
        random_state=42,
        stratify=target,
    )
    pipeline = _pipeline(estimator)
    pipeline.fit(x_train, y_train)

    train_probabilities = pipeline.predict_proba(x_train)[:, 1]
    prediction_threshold = round(_best_threshold(y_train, train_probabilities), 4)

    probabilities = pipeline.predict_proba(x_test)[:, 1]
    predictions = (probabilities >= prediction_threshold).astype(int)
    holdout_metrics = {
        "accuracy": round(float(accuracy_score(y_test, predictions)), 4),
        "precision": round(float(precision_score(y_test, predictions, zero_division=0)), 4),
        "recall": round(float(recall_score(y_test, predictions, zero_division=0)), 4),
        "f1": round(float(f1_score(y_test, predictions, zero_division=0)), 4),
        "roc_auc": round(float(roc_auc_score(y_test, probabilities)), 4),
    }

    bundle = {
        "model": pipeline,
        "model_name": selected_model_name,
        "feature_columns": NUMERIC_FEATURES + CATEGORICAL_FEATURES,
        "target_name": TARGET_COLUMN,
        "prediction_threshold": prediction_threshold,
    }
    metrics = {
        "selected_model": selected_model_name,
        "model_comparison": comparison,
        "holdout_metrics": holdout_metrics,
        "dataset_rows": int(len(dataset)),
        "positive_rate": round(float(target.mean()), 4),
        "prediction_threshold": prediction_threshold,
        "label_definition": LABEL_DEFINITION,
        "dataset_name": settings.dataset_path.name,
    }

    settings.model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(bundle, settings.model_path)
    joblib.dump(metrics, settings.metrics_path)
    return metrics


def ensure_trained_artifacts() -> dict:
    if settings.model_path.exists() and settings.metrics_path.exists():
        metrics = joblib.load(settings.metrics_path)
        if "prediction_threshold" in metrics and "label_definition" in metrics:
            return metrics
    return train_and_save_model()


if __name__ == "__main__":
    print(train_and_save_model())
