# The shapes of assistant data: what the frontend sends, what GPT returns, what the API sends back.
# The user's tasks aren't in here - the router reads them from the database itself.

import uuid
from datetime import date
from typing import Literal

from pydantic import BaseModel, Field

from app.features.tasks.schemas import Importance


class PlanItem(BaseModel):
    """One suggested change: add, edit or remove a task or template."""
    # Literal = only these exact strings are allowed
    action: Literal["add", "edit", "remove"]
    kind: Literal["task", "template"]
    # The task being edited or removed; None when adding
    target_id: uuid.UUID | None
    # None = not part of this change (e.g. a remove only needs target_id)
    title: str | None
    description: str | None
    duration_minutes: int | None
    # The full subtask list after the change, as titles
    subtasks: list[str] | None
    repeat_days: list[int] | None
    # Normal tasks only: the day the task first shows up ("YYYY-MM-DD"); None = right away or not changed
    start_date: date | None
    # 0 = low, 1 = medium, 2 = high; None = low (add) or unchanged (edit)
    importance: Importance | None


class AssistantRequest(BaseModel):
    """What the frontend sends with each chat message."""
    message: str = Field(min_length=1)
    # The plan as it is on screen, including the user's edits
    user_plan: list[PlanItem]
    # The last reply's id so OpenAI can chain the conversation; None on the first message
    previous_response_id: str | None = None


class AiOutput(BaseModel):
    """The structured answer GPT must return."""
    reply: str
    ai_plan: list[PlanItem]


class AssistantResponse(AiOutput):
    """What the API sends back: GPT's answer plus the id for the next message."""
    response_id: str
