# What "today" means for scheduled tasks, and the filter that hides a task until its start date.
# Used by the tasks router and the assistant (which loads the tasks on its own). Both are SQL pieces:
# the database works out the date, the same way create_repeat_tasks() does.

from sqlalchemy import Date, cast, func, or_

from app.features.tasks.models import Task


def lisbon_today():
    """Today's date in Lisbon, as SQL: now() turned into Lisbon time, then cut down to the date."""
    return cast(func.timezone("Europe/Lisbon", func.now()), Date)


def shown_now():
    """A WHERE condition that keeps only tasks that should show: no start date, or the start date has come."""
    return or_(Task.start_date.is_(None), Task.start_date <= lisbon_today())
