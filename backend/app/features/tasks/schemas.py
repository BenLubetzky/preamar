# The shapes of task data going in and out of the API (Pydantic).
# Kept apart from models.py so the API never exposes or accepts a column by accident.

import uuid
from datetime import date, datetime

from typing import Annotated, Literal
from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.features.subtasks.schemas import SubtaskEdit, SubtaskRead

# Weekdays a task repeats on: each one 0 (Sunday) to 6 (Saturday).
# AfterValidator runs after the normal checks pass: it removes duplicates (set) and sorts them,
# so [3, 1, 3] is saved as [1, 3].
RepeatDays = Annotated[
    list[Annotated[int, Field(ge=0, le=6)]],
    AfterValidator(lambda days: sorted(set(days))),
]

# How important a task is: 0 = low, 1 = medium, 2 = high. Literal = only these exact values are allowed.
# Also used by the assistant's PlanItem, so the AI can only pick one of these.
Importance = Literal[0, 1, 2]

class TaskCreate(BaseModel):
    # What the frontend sends to create a task. No id, user_id, done_at or created_at,
    # These will all be filled by the backend so they can't be faked
    title: str = Field(min_length=1)
    description: str | None = None
    # gt = greater than
    duration_minutes: int = Field(gt=0)
    subtasks: list[Annotated[str, Field(min_length=1)]] = []
    # Only set when creating: a task can't be turned into a template later (TaskUpdate has no is_template)
    is_template: bool = False
    # Empty = doesn't repeat. Not empty = the task is saved as a template (the router does that)
    repeat_days: RepeatDays = []
    # The day the task first shows up (date only). None = right away. Not allowed on a template (the router checks).
    start_date: date | None = None
    # Required: the frontend always sends one (its forms start on low)
    importance: Importance

class TaskRead(BaseModel):
    # What the API sends back for one task. user_id is left out on purpose since the frontend knows already 
    # who's logged in.

    # model_config is where we put the schema's settings, when putting from_attributes as True,
    # pydantic also accepts an object, as opposed to just a dictionary
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    duration_minutes: int
    done_at: datetime | None
    is_template: bool
    repeat_days: list[int]
    # Set on a copy made by the repeat job; the frontend uses it to hide editing
    template_id: uuid.UUID | None
    created_at: datetime
    importance: Importance
    subtasks: list[SubtaskRead]


class TaskScheduledRead(TaskRead):
    # What the API sends back for one scheduled task (GET /tasks/scheduled): everything in TaskRead plus
    # the day it shows up. Kept out of TaskRead because nothing else needs to know a task had a date.
    start_date: date


class TaskUpdate(BaseModel):
    title: str = Field(default=None, min_length=1)
    description: str | None = None
    duration_minutes: int = Field(default=None, gt=0)
    # Not sent = leave as is; [] = stop repeating. Only templates can have repeat days.
    repeat_days: RepeatDays = None
    # Not sent = leave as is; null = show up right away. Not allowed on a template (the router checks).
    start_date: date | None = None
    # None = leave subtasks alone; a list = make the subtasks match it exactly
    subtasks: list[SubtaskEdit] | None = None
    # Not sent = leave as is. Typed without None, so a sent null is refused (the column can't be empty)
    importance: Importance = None