from pathlib import Path
from secrets import token_urlsafe

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    environment: str = Field(default="development", alias="NODE_ENV")
    secret_key: str = Field(default_factory=lambda: token_urlsafe(48), alias="JWT_SECRET")
    algorithm: str = "HS256"
    jwt_expires_in: str = Field(default="1d", alias="JWT_EXPIRES_IN")
    database_url: str = Field(default=f"sqlite:///{(BASE_DIR / 'velora.db').as_posix()}", alias="DATABASE_URL")
    api_key: str | None = Field(default=None, alias="API_KEY")
    tmdb_api_key: str | None = Field(default=None, alias="TMDB_API_KEY")
    tmdb_base_url: str = "https://api.themoviedb.org/3"
    image_base_url: str = "https://image.tmdb.org/t/p/original"
    poster_base_url: str = "https://image.tmdb.org/t/p/w500"
    model_path: Path = BASE_DIR / "artifacts" / "retention_model.joblib"
    metrics_path: Path = BASE_DIR / "artifacts" / "retention_metrics.joblib"
    dataset_path: Path = BASE_DIR / "data" / "historical_watch_sessions.csv"
    tmdb_cache_ttl_seconds: int = 900
    admin_email: str = Field(default="admin@velora.com", alias="ADMIN_EMAIL")
    admin_password: str | None = Field(default=None, alias="ADMIN_PASSWORD")
    expose_reset_code: bool = Field(default=False, alias="EXPOSE_RESET_CODE")
    allowed_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    model_config = SettingsConfigDict(env_file=".env", populate_by_name=True, extra="ignore")

    @property
    def access_token_expire_minutes(self) -> int:
        value = self.jwt_expires_in.strip().lower()
        if value.endswith("d"):
            return int(value[:-1]) * 24 * 60
        if value.endswith("h"):
            return int(value[:-1]) * 60
        if value.endswith("m"):
            return int(value[:-1])
        return int(value)


settings = Settings()
