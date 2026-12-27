"""Initial WORLD BUILDERS schema

Revision ID: 001_world_builders
Revises:
Create Date: 2026-12-27
"""
from alembic import op
from app.database import Base
import app.models  # noqa: F401

revision = "001_world_builders"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
