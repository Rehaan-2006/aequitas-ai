# Aequitas AI

A legal research and drafting assistant that independently verifies every
citation it shows a user, and abstains rather than guesses when it can't
confirm something. Benchmarked against published hallucination-rate baselines
for general-purpose LLMs and commercial legal-AI tools.

Full build plan: [`docs/aequitas-ai-build-plan.md`](docs/aequitas-ai-build-plan.md). Current status and architecture decisions live in [`docs/aequitas-ai-project-status.md`](docs/aequitas-ai-project-status.md) and [`docs/DECISIONS.md`](docs/DECISIONS.md).

**Status: Backend API (Modules 0–9 + per-request Gemini/OpenRouter LLM selection), Evaluation (Module 16), and Multi-Page Frontend (Modules 10–12 + placeholder pricing) complete. Document Audit (9.5/13), PDF/DOCX export, live billing (14), and deployment (15) remain open.**

---

## Quick start

```
git clone https://github.com/Rehaan-2006/aequitas-ai
cd aequitas-ai

# Backend
cd backend
cp .env.example .env
cd ..

# Frontend
cd frontend
cp .env.example .env
cd ..

# Everything, via Docker
docker compose up
```

- Backend: http://localhost:8000/health → `{"status": "ok"}`
- Frontend: http://localhost:5173 → Aequitas AI web app (landing, auth, dashboard, research chat, drafting, pricing, profile)

Or run each side natively without Docker — see `backend/README.md` and
`frontend/README.md`.

---

## What's in here

```
backend/    FastAPI, managed with uv. See backend/README.md.
frontend/   React (Vite) + Tailwind CSS. See frontend/README.md.
docs/       Build plan and (later) architecture notes.
```

## Stack

| Layer            | Choice                                  |
| ---------------- | ---------------------------------------- |
| Backend          | FastAPI (Python), managed with `uv`      |
| Agents / LLMs    | PydanticAI (OpenRouter + Google Gemini API) |
| Frontend         | React (Vite) + Tailwind CSS v4 + React Router |
| Database/Auth    | Supabase (Postgres + Auth + Storage)     |
| Vector search    | pgvector (`BAAI/bge-base-en-v1.5`)       |
| Hosting (planned)| Backend on Render/Fly.io, frontend on Vercel |

Full rationale for each choice is in the build plan.

## Contributing

Each module has its own definition-of-done checklist in the build plan —
treat it as a hard gate before starting the next module. Apply the code
standards in the build plan's Section 7 from the start, not retroactively.
