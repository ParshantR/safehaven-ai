import logging

from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.chat import Conversation, Message
from app.models.user import User
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ConversationDetail,
    ConversationSummary,
)
from app.services.llm import LLMError
from app.services.rag import answer_question

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/chat", tags=["Chat"])


def _get_own_conversation(db: Session, conversation_id: int, user: User) -> Conversation:
    conversation = db.get(Conversation, conversation_id)
    # Same 404 for "missing" and "someone else's", so IDs can't be probed
    if conversation is None or conversation.user_id != user.id:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Conversation not found")
    return conversation


@router.post("", response_model=ChatResponse)
def chat(
    data: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if data.conversation_id is not None:
        conversation = _get_own_conversation(db, data.conversation_id, current_user)
    else:
        conversation = Conversation(user_id=current_user.id, title=data.question[:60])
        db.add(conversation)
        db.flush()

    try:
        result = answer_question(data.question, current_user)
    except LLMError as exc:
        db.rollback()
        logger.error("LLM failed: %r", exc.__cause__)
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, str(exc))

    db.add(Message(conversation_id=conversation.id, role="user", content=data.question))
    db.add(
        Message(
            conversation_id=conversation.id,
            role="assistant",
            content=result.answer,
            answered=result.answered,
            citations=[c.model_dump() for c in result.citations],
        )
    )
    conversation.updated_at = datetime.now(timezone.utc)
    db.commit()

    result.conversation_id = conversation.id
    return result


@router.get("/conversations", response_model=list[ConversationSummary])
def list_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.scalars(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .order_by(Conversation.updated_at.desc())
    ).all()


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
def get_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return _get_own_conversation(db, conversation_id, current_user)


@router.delete("/conversations/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    conversation = _get_own_conversation(db, conversation_id, current_user)
    db.delete(conversation)
    db.commit()