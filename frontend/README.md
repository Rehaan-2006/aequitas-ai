# Aequitas AI — Frontend

React (Vite) + Tailwind CSS v4 + React Router + Aceternity UI components.

## Local dev

```bash
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

## Build & Lint

```bash
npm run lint
npm run build
```

## Environment variables

Configured in `frontend/.env` (see `.env.example`):
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anon key
- `VITE_API_BASE_URL` — FastAPI backend base URL (defaults to `http://localhost:8000`)

## Routes

- Public: `/`, `/login`, `/signup`, `/pricing`
- Protected (Supabase auth required): `/dashboard`, `/research`, `/draft`, `/profile`
