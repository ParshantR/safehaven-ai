# SafeHaven HR & Compliance AI Assistant
![CI](https://github.com/rpt9kor-ux/safehaven-ai/actions/workflows/ci.yml/badge.svg)

An HR and policy-compliance assistant built with Retrieval-Augmented
Generation (RAG). Employees ask questions in plain English and get answers
grounded in uploaded policy PDFs, with page-level citations. Built as a
portfolio project for a simulated client scenario (see `docs/PROJECT_BRIEF.md`).

## Features
- Chat with citations: every answer shows document name, page and source text
- "I don't know" behaviour: a relevance cutoff refuses to guess
- Role-based access control: Employees see General documents, HR Admins see everything
- Access filtering inside the vector query, so restricted text is never retrieved
- Admin dashboard: upload, rename, re-level and delete documents; manage user roles
- Per-user chat history
- JWT authentication with bcrypt-hashed passwords
- Pluggable LLM layer (Gemini, an OpenAI-compatible gateway, or a mock for tests)

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Vector search | Qdrant, FastEmbed (BAAI/bge-small-en-v1.5) |
| Database | SQLite (PostgreSQL planned) |
| Auth | JWT, bcrypt |

## Architecture
React UI -> FastAPI -> SQL database (users, documents, chat history)
and Qdrant (chunk vectors with page and access metadata).

## Run locally
```bash
# Backend
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1        # Windows PowerShell
pip install -r requirements.txt
cp .env.example .env               # then fill in the values
python scripts/create_admin.py
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. API docs are at http://127.0.0.1:8000/docs.

Set `LLM_PROVIDER=mock` in `.env` to run without any AI service.

## Security notes
- Passwords hashed with bcrypt; secrets only in `.env`
- Role checks enforced in the backend, not just the UI
- Known trade-off: the JWT is kept in localStorage; httpOnly cookies would be stronger

## Roadmap
- Automated tests and CI
- Docker Compose deployment with PostgreSQL and Qdrant server
- Evaluation of citation accuracy
