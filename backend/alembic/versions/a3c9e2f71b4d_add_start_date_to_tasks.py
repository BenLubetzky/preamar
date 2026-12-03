"""add start_date to tasks

Revision ID: a3c9e2f71b4d
Revises: 1e05600db6a3
Create Date: 2026-12-03 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a3c9e2f71b4d'
down_revision: Union[str, Sequence[str], None] = '1e05600db6a3'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # The day a task first shows up (date only). Nullable, so every task that already exists
    # stays NULL = shows up right away.
    op.add_column('tasks', sa.Column('start_date', sa.Date(), nullable=True))

    # A template can't have a start date (same rule as __table_args__ in models.py;
    # autogenerate doesn't pick up check constraints, so it's written here by hand).
    op.create_check_constraint('start_date_not_templates', 'tasks', 'start_date IS NULL OR NOT is_template')


def downgrade() -> None:
    """Downgrade schema."""
    # The rule goes first, since it uses the column.
    op.drop_constraint('start_date_not_templates', 'tasks', type_='check')
    op.drop_column('tasks', 'start_date')
