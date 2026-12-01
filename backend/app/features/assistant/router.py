# The /assistant endpoint: one chat message in, GPT's reply and ai_plan out.
# The user comes from the token (core/auth.py); the GPT work happens in service.py.

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.auth import get_current_user_id
from app.core.database import get_db
from app.features.assistant.schemas import AssistantRequest, AssistantResponse
from app.features.assistant.service import ask_assistant

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("")
def chat(
    request: AssistantRequest,
    user_id: uuid.UUID = Depends(get_current_user_id),
    db: Session = Depends(get_db),
) -> AssistantResponse:
    """Send one chat message to the AI assistant and return its reply and ai_plan. Changes no data."""
    return ask_assistant(request, user_id, db)
