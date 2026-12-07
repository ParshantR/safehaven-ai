from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    conversation_id: int | None = None


class Citation(BaseModel):
    document_id: int
    title: str
    page_number: int
    snippet: str
    score: float


class ChatResponse(BaseModel):
    conversation_id: int | None = None
    answer: str
    answered: bool
    citations: list[Citation]


class MessageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    role: str
    content: str
    answered: bool | None
    citations: list[Citation] | None
    created_at: datetime


class ConversationSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    updated_at: datetime


class ConversationDetail(ConversationSummary):
    messages: list[MessageRead]