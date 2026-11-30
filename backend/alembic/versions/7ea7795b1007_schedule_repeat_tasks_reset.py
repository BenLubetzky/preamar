"""schedule repeat tasks reset

Revision ID: 7ea7795b1007
Revises: f4f443630baa
Create Date: 2026-11-30 17:03:02.323123

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7ea7795b1007'
down_revision: Union[str, Sequence[str], None] = 'f4f443630baa'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # New job, minute 0 of every hour: bring back repeating tasks whose day it is.
    # "Today" is Lisbon time. extract(dow) gives 0 = Sunday ... 6 = Saturday, same as repeat_days.
    # Only tasks marked done before today come back, so one done earlier today stays done.
    # The first UPDATE clears done_at on those tasks and hands their ids (RETURNING id)
    # to the second UPDATE, which clears done_at on their subtasks so the checklist starts fresh.
    op.execute("""
        SELECT cron.schedule(
            'reset-repeat-tasks',
            '0 * * * *',
            $$
            WITH reset AS (
                UPDATE public.tasks
                SET done_at = NULL
                WHERE done_at IS NOT NULL
                  AND extract(dow FROM now() AT TIME ZONE 'Europe/Lisbon')::smallint = ANY(repeat_days)
                  AND (done_at AT TIME ZONE 'Europe/Lisbon')::date < (now() AT TIME ZONE 'Europe/Lisbon')::date
                RETURNING id
            )
            UPDATE public.subtasks SET done_at = NULL WHERE task_id IN (SELECT id FROM reset)
            $$
        )
    """)

    # Replace the cleanup job so it skips repeating tasks (empty repeat_days = doesn't repeat).
    op.execute("SELECT cron.unschedule('delete-done-tasks')")
    op.execute("""
        SELECT cron.schedule(
            'delete-done-tasks',
            '0 * * * *',
            $$DELETE FROM public.tasks WHERE done_at < now() - interval '24 hours' AND cardinality(repeat_days) = 0$$
        )
    """)


def downgrade() -> None:
    """Downgrade schema."""
    # Remove the reset job and put the cleanup job back to how it was.
    op.execute("SELECT cron.unschedule('reset-repeat-tasks')")
    op.execute("SELECT cron.unschedule('delete-done-tasks')")
    op.execute("""
        SELECT cron.schedule(
            'delete-done-tasks',
            '0 * * * *',
            $$DELETE FROM public.tasks WHERE done_at < now() - interval '24 hours'$$
        )
    """)
