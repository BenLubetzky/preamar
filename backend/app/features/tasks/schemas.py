# The shapes of task data going in and out of the API (Pydantic).
# Kept apart from models.py so the API never exposes or accepts a column by accident.

import uuid
from datetime import datetime

from typing import Annotated
from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.features.subtasks.schemas import SubtaskEdit, SubtaskRead

# Weekdays a task repeats on: each one 0 (Sunday) to 6 (Saturday).
# AfterValidator runs after the normal checks pass: it removes duplicates (set) and sorts them,
# so [3, 1, 3] is saved as [1, 3].
RepeatDays = Annotated[
    list[Annotated[int, Field(ge=0, le=6)]],
    AfterValidator(lambda days: sorted(set(days))),
]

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
    subtasks: list[SubtaskRead]


class TaskUpdate(BaseModel):
    title: str = Field(default=None, min_length=1)
    description: str | None = None
    duration_minutes: int = Field(default=None, gt=0)
    # Not sent = leave as is; [] = stop repeating. Only templates can have repeat days.
    repeat_days: RepeatDays = None
    # None = leave subtasks alone; a list = make the subtasks match it exactly
    subtasks: list[SubtaskEdit] | None = None