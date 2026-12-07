import os
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

# backend/ folder, so .env is found no matter where you run the app from
BASE_DIR = Path(__file__).resolve().parent.parent.parent
ENV_FILE_PATH = os.path.join(BASE_DIR, ".env")


class Settings(BaseSettings):
    app_name: str = "SafeHaven HR & Compliance AI"
    database_url: str = "sqlite:///./safehaven.db"
    secret_key: str  # no default on purpose: must come from .env
    access_token_expire_minutes: int = 60

    # Uploads
    upload_dir: str = "uploads"
    max_upload_mb: int = 20

    # Vector database: empty qdrant_url = local folder mode
    qdrant_url: str | None = None
    qdrant_path: str = "qdrant_data"
    qdrant_collection: str = "policy_chunks"

    # Embedding model (384-dimension vectors)
    embedding_model: str = "BAAI/bge-small-en-v1.5"
    embedding_dim: int = 384
    model_cache_dir: str = "models_cache"

    # RAG behaviour
    rag_top_k: int = 5
    rag_min_score: float = 0.65  # chunks scoring below this are ignored

    # LLM provider: "farm", "gemini" or "mock"
    llm_provider: str = "mock"

    # Google Gemini
    gemini_api_key: str | None = None
    llm_model: str = "gemini-2.5-flash"

    # Bosch Model Farm (OpenAI-compatible gateway)
    farm_base_url: str | None = None
    farm_api_key: str | None = None
    farm_model: str | None = None
    farm_chat_path: str = (
        "/api/openai/deployments/{model}/chat/completions"
        "?api-version=2024-05-01-preview"
    )
    farm_temperature: float | None = None  # GPT-5 models only allow the default

    # Frontend addresses allowed to call the API
    cors_origins: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    model_config = SettingsConfigDict(env_file=ENV_FILE_PATH)


settings = Settings()