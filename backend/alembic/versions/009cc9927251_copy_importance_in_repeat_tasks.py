"""copy importance in repeat tasks

Revision ID: 009cc9927251
Revises: b70cf7b842e0
Create Date: 2026-12-07 12:38:31.629591

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '009cc9927251'
down_revision: Union[str, Sequence[str], None] = 'b70cf7b842e0'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Updated create_repeat_tasks to include importance
    op.execute("""
            CREATE OR REPLACE FUNCTION public.create_repeat_tasks() RETURNS void
            LANGUAGE sql AS $$
                WITH today AS (
                    SELECT (now() AT TIME ZONE 'Europe/Lisbon')::date AS day
                ),
                new_tasks AS (
                    INSERT INTO public.tasks (id, user_id, title, description, duration_minutes, template_id, importance)
                    SELECT gen_random_uuid(), t.user_id, t.title, t.description, t.duration_minutes, t.id, t.importance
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


def downgrade() -> None:
    """Put back the old create_repeat_tasks, which doesn't copy importance."""
    op.execute("""
            CREATE OR REPLACE FUNCTION public.create_repeat_tasks() RETURNS void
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
