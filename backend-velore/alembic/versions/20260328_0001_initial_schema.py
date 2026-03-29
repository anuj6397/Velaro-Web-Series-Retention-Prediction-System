"""initial schema

Revision ID: 20260328_0001
Revises:
Create Date: 2026-03-28 23:00:00
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "20260328_0001"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "content_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("slug", sa.String(length=120), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("content_type", sa.String(length=50), nullable=False),
        sa.Column("genre", sa.String(length=100), nullable=False),
        sa.Column("episodes", sa.Integer(), nullable=False),
        sa.Column("duration_hours", sa.Float(), nullable=False),
        sa.Column("engagement_score", sa.Float(), nullable=False),
        sa.Column("poster_url", sa.String(length=500), nullable=False),
        sa.Column("hero_tag", sa.String(length=120), nullable=False),
        sa.Column("synopsis", sa.String(length=600), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_content_items_id"), "content_items", ["id"], unique=False)
    op.create_index(op.f("ix_content_items_slug"), "content_items", ["slug"], unique=True)

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)
    op.create_index(op.f("ix_users_id"), "users", ["id"], unique=False)

    op.create_table(
        "my_list_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("tmdb_id", sa.Integer(), nullable=False),
        sa.Column("media_type", sa.String(length=20), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("poster_url", sa.String(length=500), nullable=True),
        sa.Column("backdrop_url", sa.String(length=500), nullable=True),
        sa.Column("overview", sa.String(length=1200), nullable=False),
        sa.Column("release_date", sa.String(length=30), nullable=True),
        sa.Column("added_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id", "tmdb_id", "media_type", name="uq_my_list_user_media"),
    )
    op.create_index(op.f("ix_my_list_items_id"), "my_list_items", ["id"], unique=False)
    op.create_index(op.f("ix_my_list_items_tmdb_id"), "my_list_items", ["tmdb_id"], unique=False)
    op.create_index(op.f("ix_my_list_items_user_id"), "my_list_items", ["user_id"], unique=False)

    op.create_table(
        "password_reset_tokens",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("token", sa.String(length=12), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("expires_at", sa.DateTime(), nullable=False),
        sa.Column("used_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_password_reset_tokens_id"), "password_reset_tokens", ["id"], unique=False)
    op.create_index(op.f("ix_password_reset_tokens_token"), "password_reset_tokens", ["token"], unique=False)
    op.create_index(op.f("ix_password_reset_tokens_user_id"), "password_reset_tokens", ["user_id"], unique=False)

    op.create_table(
        "prediction_history",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("watch_time", sa.Float(), nullable=False),
        sa.Column("episodes_watched", sa.Integer(), nullable=False),
        sa.Column("genre", sa.String(length=100), nullable=False),
        sa.Column("engagement_score", sa.Float(), nullable=False),
        sa.Column("retained_probability", sa.Float(), nullable=False),
        sa.Column("predicted_label", sa.String(length=50), nullable=False),
        sa.Column("model_name", sa.String(length=100), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_prediction_history_id"), "prediction_history", ["id"], unique=False)
    op.create_index(op.f("ix_prediction_history_user_id"), "prediction_history", ["user_id"], unique=False)

    op.create_table(
        "watch_sessions",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("tmdb_id", sa.Integer(), nullable=False),
        sa.Column("media_type", sa.String(length=20), nullable=False),
        sa.Column("title", sa.String(length=255), nullable=False),
        sa.Column("poster_url", sa.String(length=500), nullable=True),
        sa.Column("total_duration", sa.Float(), nullable=False),
        sa.Column("watch_time", sa.Float(), nullable=False),
        sa.Column("pause_count", sa.Integer(), nullable=False),
        sa.Column("skip_count", sa.Integer(), nullable=False),
        sa.Column("click_count", sa.Integer(), nullable=False),
        sa.Column("binge_factor", sa.Float(), nullable=False),
        sa.Column("user_history", sa.Integer(), nullable=False),
        sa.Column("engagement_score", sa.Float(), nullable=False),
        sa.Column("watch_ratio", sa.Float(), nullable=False),
        sa.Column("retention_probability", sa.Float(), nullable=True),
        sa.Column("retention_label", sa.String(length=50), nullable=True),
        sa.Column("completed", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_watch_sessions_id"), "watch_sessions", ["id"], unique=False)
    op.create_index(op.f("ix_watch_sessions_tmdb_id"), "watch_sessions", ["tmdb_id"], unique=False)
    op.create_index(op.f("ix_watch_sessions_user_id"), "watch_sessions", ["user_id"], unique=False)

    op.create_table(
        "watch_events",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("content_id", sa.Integer(), nullable=False),
        sa.Column("prediction_id", sa.Integer(), nullable=False),
        sa.Column("watched_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["content_id"], ["content_items.id"]),
        sa.ForeignKeyConstraint(["prediction_id"], ["prediction_history.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(op.f("ix_watch_events_content_id"), "watch_events", ["content_id"], unique=False)
    op.create_index(op.f("ix_watch_events_id"), "watch_events", ["id"], unique=False)
    op.create_index(op.f("ix_watch_events_prediction_id"), "watch_events", ["prediction_id"], unique=False)
    op.create_index(op.f("ix_watch_events_user_id"), "watch_events", ["user_id"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_watch_events_user_id"), table_name="watch_events")
    op.drop_index(op.f("ix_watch_events_prediction_id"), table_name="watch_events")
    op.drop_index(op.f("ix_watch_events_id"), table_name="watch_events")
    op.drop_index(op.f("ix_watch_events_content_id"), table_name="watch_events")
    op.drop_table("watch_events")

    op.drop_index(op.f("ix_watch_sessions_user_id"), table_name="watch_sessions")
    op.drop_index(op.f("ix_watch_sessions_tmdb_id"), table_name="watch_sessions")
    op.drop_index(op.f("ix_watch_sessions_id"), table_name="watch_sessions")
    op.drop_table("watch_sessions")

    op.drop_index(op.f("ix_prediction_history_user_id"), table_name="prediction_history")
    op.drop_index(op.f("ix_prediction_history_id"), table_name="prediction_history")
    op.drop_table("prediction_history")

    op.drop_index(op.f("ix_password_reset_tokens_user_id"), table_name="password_reset_tokens")
    op.drop_index(op.f("ix_password_reset_tokens_token"), table_name="password_reset_tokens")
    op.drop_index(op.f("ix_password_reset_tokens_id"), table_name="password_reset_tokens")
    op.drop_table("password_reset_tokens")

    op.drop_index(op.f("ix_my_list_items_user_id"), table_name="my_list_items")
    op.drop_index(op.f("ix_my_list_items_tmdb_id"), table_name="my_list_items")
    op.drop_index(op.f("ix_my_list_items_id"), table_name="my_list_items")
    op.drop_table("my_list_items")

    op.drop_index(op.f("ix_users_id"), table_name="users")
    op.drop_index(op.f("ix_users_email"), table_name="users")
    op.drop_table("users")

    op.drop_index(op.f("ix_content_items_slug"), table_name="content_items")
    op.drop_index(op.f("ix_content_items_id"), table_name="content_items")
    op.drop_table("content_items")
