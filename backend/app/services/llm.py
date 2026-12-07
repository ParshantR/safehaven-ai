import time
from functools import lru_cache

import httpx

from app.core.config import settings

MAX_ATTEMPTS = 3
RETRY_STATUS = {429, 500, 502, 503, 504}


class LLMError(Exception):
    """Raised when the AI service cannot produce an answer."""


class _HTTPFailure(Exception):
    def __init__(self, status: int, body: str):
        super().__init__(f"HTTP {status}: {body[:300]}")
        self.status = status


# ---------- Mock (offline development and tests) ----------
def _mock_answer(user_prompt: str) -> str:
    lines = user_prompt.split("\n")
    if len(lines) < 3:  # plain prompt without sources
        return "[MOCK ANSWER] This is a mock reply."
    return f"[MOCK ANSWER] {lines[2].strip()[:300]} [{lines[1].strip()}]"


# ---------- Bosch Model Farm ----------
def _farm_answer(system_prompt: str, user_prompt: str) -> str:
    if not (settings.farm_base_url and settings.farm_api_key and settings.farm_model):
        raise LLMError("FARM_BASE_URL, FARM_API_KEY and FARM_MODEL must be set in .env")

    url = settings.farm_base_url.rstrip("/") + settings.farm_chat_path.format(
        model=settings.farm_model
    )
    body = {
        "model": settings.farm_model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }
    if settings.farm_temperature is not None:
        body["temperature"] = settings.farm_temperature

    response = httpx.post(
        url,
        json=body,
        headers={
            "Authorization": f"Bearer {settings.farm_api_key}",
            "Content-Type": "application/json",
        },
        timeout=120,
    )
    if response.status_code != 200:
        raise _HTTPFailure(response.status_code, response.text)
    return (response.json()["choices"][0]["message"]["content"] or "").strip()


# ---------- Gemini ----------
@lru_cache
def _gemini_client():
    from google import genai

    if not settings.gemini_api_key:
        raise LLMError("GEMINI_API_KEY is not set in .env")
    return genai.Client(api_key=settings.gemini_api_key)


def _gemini_answer(system_prompt: str, user_prompt: str) -> str:
    from google.genai import types

    response = _gemini_client().models.generate_content(
        model=settings.llm_model,
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_prompt, temperature=0.2
        ),
    )
    return (response.text or "").strip()


# ---------- Public function used by the rest of the app ----------
def generate_answer(system_prompt: str, user_prompt: str) -> str:
    """Sends one prompt to the configured LLM provider and returns the text."""
    provider = settings.llm_provider
    if provider == "mock":
        return _mock_answer(user_prompt)

    call = {"farm": _farm_answer, "gemini": _gemini_answer}.get(provider)
    if call is None:
        raise LLMError(f"Unknown LLM_PROVIDER: {provider}")

    last_error: Exception | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        try:
            return call(system_prompt, user_prompt)
        except LLMError:
            raise
        except _HTTPFailure as exc:
            last_error = exc
            if exc.status not in RETRY_STATUS:
                break
        except Exception as exc:
            last_error = exc
        if attempt < MAX_ATTEMPTS:
            time.sleep(2 * attempt)

    raise LLMError("The AI service is currently unavailable") from last_error