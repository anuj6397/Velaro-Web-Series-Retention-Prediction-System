from pydantic import BaseModel, Field


class AnalyticsStat(BaseModel):
    label: str
    value: str
    helper: str


class TrendPoint(BaseModel):
    label: str
    sessions: int
    retained: int


class ModelMetric(BaseModel):
    accuracy: float = Field(ge=0, le=1)
    precision: float = Field(ge=0, le=1)
    recall: float = Field(ge=0, le=1)
    f1: float = Field(ge=0, le=1)
    roc_auc: float = Field(ge=0, le=1)


class ModelComparisonItem(BaseModel):
    model_name: str
    cv_accuracy: float
    cv_precision: float
    cv_recall: float
    cv_f1: float
    cv_roc_auc: float


class AnalyticsSource(BaseModel):
    label: str
    value: str
    helper: str


class AnalyticsOverview(BaseModel):
    stats: list[AnalyticsStat]
    trend: list[TrendPoint]
    holdout_metrics: ModelMetric
    selected_model: str
    model_comparison: list[ModelComparisonItem]
    data_sources: list[AnalyticsSource]
    dataset_rows: int
    positive_rate: float = Field(ge=0, le=1)
    prediction_threshold: float = Field(ge=0, le=1)
    label_definition: str
