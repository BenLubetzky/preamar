# The tasks table: one row per task a user created, normal tasks and templates (is_template)
# Each row belongs to a user through user_id (points at the users table)

import uuid
from datetime import date, datetime

from sqlalchemy import ARRAY, CheckConstraint, Date, DateTime, ForeignKey, SmallInteger, false, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from typing import TYPE_CHECKING

# To avoid circular import (since subtasks import tasks we don't want to get caught in an infinite loop)
if TYPE_CHECKING:
    from app.features.subtasks.models import Subtask

from app.core.database import Base
import app.features.users.models # noqa: F401

class Task(Base):
    __tablename__ = "tasks"
    # Rules the database itself enforces: only a template can have repeat days,
    # a template can't have a start date, and importance is 0, 1 or 2.
    __table_args__ = (
        CheckConstraint("cardinality(repeat_days) = 0 OR is_template", name="repeat_only_templates"),
        CheckConstraint("start_date IS NULL OR NOT is_template", name="start_date_not_templates"),
        CheckConstraint("importance BETWEEN 0 AND 2", name="importance_range"),
    )

    id:Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id:Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    title:Mapped[str]
    description:Mapped[str | None]
    duration_minutes:Mapped[int]
    done_at:Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # A template is never done; it's only copied into new normal tasks.
    # server_default fills in false for the rows that already exist when the column is added.
    is_template:Mapped[bool] = mapped_column(default=False, server_default=false())
    # Templates only: weekdays a copy of it is added to the task list, 0 = Sunday ... 6 = Saturday.
    # Empty list = doesn't repeat. server_default fills in {} for the rows that already exist.
    repeat_days:Mapped[list[int]] = mapped_column(ARRAY(SmallInteger), default=list, server_default="{}")
    # On a copy made by the repeat job: the template it came from, so the job knows a copy already exists.
    # SET NULL: deleting the template keeps its copies, they just stop pointing at it.
    template_id:Mapped[uuid.UUID | None] = mapped_column(ForeignKey("tasks.id", ondelete="SET NULL"))
    # Normal tasks only: the day (Lisbon time) the task first shows up; until then it's a scheduled task.
    # Date only, no time. None = shows up right away.
    start_date:Mapped[date | None] = mapped_column(Date)
    # How important the task is: 0 = low, 1 = medium, 2 = high (importance_range keeps it to those).
    # server_default fills in 0 for the rows that already exist.
    importance:Mapped[int] = mapped_column(SmallInteger, server_default="0")
    created_at:Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    subtasks: Mapped[list["Subtask"]] = relationship(
        order_by="Subtask.created_at", cascade="all, delete-orphan", passive_deletes=True
    )