from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.models.document import AccessLevel


class DocumentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    original_filename: str
    access_level: str
    page_count: int
    chunk_count: int
    created_at: datetime
  # put this with the other imports at the top

class DocumentUpdate(BaseModel):
    title: str | None = None
    access_level: AccessLevel | None = None