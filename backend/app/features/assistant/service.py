# Talks to GPT for the AI assistant: reads the user's tasks and templates, sends them with the message and
# user_plan, and returns GPT's reply + ai_plan. The key and model come from OPENAI_API_KEY and MODEL in .env.

import json
import os
import uuid

from dotenv import load_dotenv
from fastapi import HTTPException
from openai import OpenAI, OpenAIError
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.features.assistant.schemas import AiOutput, AssistantRequest, AssistantResponse
from app.features.tasks.models import Task
from app.features.tasks.schedule import lisbon_today

load_dotenv()

# OpenAI() finds OPENAI_API_KEY in the environment by itself
client = OpenAI()

# Which GPT model answers, from MODEL in .env. os.environ[...] stops the server at startup if it's missing.
MODEL = os.environ["MODEL"]

# The standing rules for GPT. OpenAI doesn't carry these over with previous_response_id,
# so they're sent with every message.
INSTRUCTIONS = """
You help the user organise their tasks and templates in a task app.
Each message gives you today's date (today), their current tasks and templates, their current plan (user_plan)
and their message.

Reply in a short, friendly way, and return the full updated plan as ai_plan:
- Keep user_plan's items unless the user asks to change or drop them; the user may have edited them.
- action "add": target_id is null; fill title and duration_minutes (minutes, above 0).
- action "edit": target_id is the task's id; fill only the fields that change, the rest null.
- action "remove": target_id is the task's id; all other fields null.
- subtasks is the full list of subtask titles after the change, or null to leave them alone.
- repeat_days are weekdays, 0 = Sunday ... 6 = Saturday, and only templates can have them.
- Never edit a task with repeat_copy true; suggest editing its template instead.
- Only use ids from the tasks you were given.
- A task whose start_date is after today is scheduled: it isn't in the user's task list yet and shows up on that date.
- Before suggesting a new task, check the scheduled tasks too, so you don't plan something that's already planned.
- start_date ("YYYY-MM-DD") is only for kind "task", never templates, and must be after today.
  Use it when the user wants something done later. null = shows up right away (on an edit: leave the date alone).
- importance is 0 = low, 1 = medium, 2 = high. Set it when the user says how important something is;
  otherwise null (on an add: low, on an edit: leave it alone).
""".strip()


def load_tasks_for_ai(user_id: uuid.UUID, db: Session) -> list[dict]:
    """Return the user's unfinished tasks and their templates, cut down to what GPT needs.
    Scheduled tasks are included, so GPT doesn't suggest something that's already planned for later."""
    query = (
        select(Task)
        .where(Task.user_id == user_id, Task.done_at.is_(None))
        .options(selectinload(Task.subtasks))
        .order_by(Task.created_at)
    )
    tasks = db.scalars(query).all()
    return [
        {
            # str() because json.dumps can't write a UUID object
            "id": str(task.id),
            "kind": "template" if task.is_template else "task",
            "title": task.title,
            "description": task.description,
            "duration_minutes": task.duration_minutes,
            "subtasks": [subtask.title for subtask in task.subtasks],
            "repeat_days": task.repeat_days,
            # A daily copy of a repeating template; the app doesn't allow editing it
            "repeat_copy": task.template_id is not None,
            # isoformat() writes a date as "YYYY-MM-DD" (json.dumps can't write a date object); None = no date
            "start_date": task.start_date.isoformat() if task.start_date else None,
            "importance": task.importance,
        }
        for task in tasks
    ]


def ask_assistant(request: AssistantRequest, user_id: uuid.UUID, db: Session) -> AssistantResponse:
    """Send the user's message, tasks and user_plan to GPT and return its reply and ai_plan."""
    context = {
        # Lisbon's date, worked out by the database (db.scalar runs lisbon_today() and returns the one value),
        # so GPT can tell which tasks are scheduled
        "today": db.scalar(select(lisbon_today())).isoformat(),
        "tasks": load_tasks_for_ai(user_id, db),
        # mode="json" turns UUIDs into strings so json.dumps can write them
        "user_plan": [item.model_dump(mode="json") for item in request.user_plan],
        "message": request.message,
    }
    try:
        # responses.parse = ask GPT and make it answer in AiOutput's exact shape (structured output)
        response = client.responses.parse(
            model=MODEL,
            instructions=INSTRUCTIONS,
            input=json.dumps(context),
            text_format=AiOutput,
            # None on the first message; otherwise OpenAI chains on to the earlier conversation
            previous_response_id=request.previous_response_id,
        )
    except OpenAIError:
        # 502 = the server we depend on (OpenAI) failed
        raise HTTPException(status_code=502, detail="The AI assistant isn't available right now")

    # output_parsed is the AiOutput object; it's None if GPT refused to answer
    output = response.output_parsed
    if output is None:
        raise HTTPException(status_code=502, detail="The AI assistant couldn't answer that")

    return AssistantResponse(reply=output.reply, ai_plan=output.ai_plan, response_id=response.id)
