"""importance range check

Revision ID: c2d8a41f9e37
Revises: 009cc9927251
Create Date: 2026-12-07 14:00:00.000000

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = 'c2d8a41f9e37'
down_revision: Union[str, Sequence[str], None] = '009cc9927251'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # importance can only be 0 (low), 1 (medium) or 2 (high); same rule as __table_args__ in models.py.
    # Written by hand because autogenerate doesn't pick up check constraints.
    op.create_check_constraint('importance_range', 'tasks', 'importance BETWEEN 0 AND 2')


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint('importance_range', 'tasks', type_='check')
