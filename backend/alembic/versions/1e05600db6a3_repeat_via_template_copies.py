"""repeat via template copies

Revision ID: 1e05600db6a3
Revises: 7ea7795b1007
Create Date: 2026-11-30 17:16:01.889755

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '1e05600db6a3'
down_revision: Union[str, Sequence[str], None] = '7ea7795b1007'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # A copy points back at its template. Named so downgrade can drop it by name.
    op.add_column('tasks', sa.Column('template_id', sa.Uuid(), nullable=True))
    op.create_foreign_key('tasks_template_id_fkey', 'tasks', 'tasks', ['template_id'], ['id'], ondelete='SET NULL')

    # Only a template can have repeat days (same rule as __table_args__ in models.py;
    # autogenerate doesn't pick up check constraints, so it's written here by hand).
    op.create_check_constraint('repeat_only_templates', 'tasks', 'cardinality(repeat_days) = 0 OR is_template')

    # The old design un-marked done tasks; that job goes away.
    op.execute("SELECT cron.unschedule('reset-repeat-tasks')")

    # Adds today's copy of every repeating template whose day it is ("today" = Lisbon time,
    # extract(dow) gives 0 = Sunday ... 6 = Saturday, same as repeat_days).
    # A template is skipped if it already has a copy that's unfinished, or one made today,
    # so running it every hour never makes doubles.
    # new_tasks inserts the copies and hands back (RETURNING) each new id with its template's id;
    # the last INSERT then copies the template's subtask titles onto each new task.
    # gen_random_uuid() makes the ids, because the uuid default in models.py only runs in Python.
    op.execute("""
        CREATE FUNCTION public.create_repeat_tasks() RETURNS void
        LANGUAGE sql AS $$
            WITH today AS (
                SELECT (now() AT TIME ZONE 'Europe/Lisbon')::date AS day
            ),
            new_tasks AS (
                INSERT INTO public.tasks (id, user_id, title, description, duration_minutes, template_id)
                SELECT gen_random_uuid(), t.user_id, t.title, t.description, t.duration_minutes, t.id
                FROM public.tasks t, today
                WHERE t.is_template
                  AND extract(dow FROM today.day)::smallint = ANY(t.repeat_days)
                  AND NOT EXISTS (
                      SELECT 1 FROM public.tasks c
                      WHERE c.template_id = t.id
                        AND (c.done_at IS NULL
                             OR (c.created_at AT TIME ZONE 'Europe/Lisbon')::date = today.day)
                  )
                RETURNING id, template_id
            )
            INSERT INTO public.subtasks (id, task_id, title)
            SELECT gen_random_uuid(), n.id, s.title
            FROM new_tasks n JOIN public.subtasks s ON s.task_id = n.template_id
        $$
    """)
    # Supabase lets logged-in users call public functions straight from the browser; only
    # the backend and the cron job should run this one.
    op.execute("REVOKE EXECUTE ON FUNCTION public.create_repeat_tasks() FROM PUBLIC, anon, authenticated")

    # Run it at minute 0 of every hour, so a new day's copies show up right after midnight.
    op.execute("SELECT cron.schedule('create-repeat-tasks', '0 * * * *', 'SELECT public.create_repeat_tasks()')")


def downgrade() -> None:
    """Downgrade schema."""
    # Back to how 7ea7795b1007 left it: no copy job or function, the reset job returns.
    op.execute("SELECT cron.unschedule('create-repeat-tasks')")
    op.execute("DROP FUNCTION public.create_repeat_tasks()")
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
    op.drop_constraint('repeat_only_templates', 'tasks', type_='check')
    op.drop_constraint('tasks_template_id_fkey', 'tasks', type_='foreignkey')
    op.drop_column('tasks', 'template_id')
