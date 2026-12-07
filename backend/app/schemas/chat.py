from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class Citation(BaseModel):
    document_id: int
    title: str
    page_number: int
    snippet: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    answered: bool  # False when nothing relevant was found
    citations: list[Citation]