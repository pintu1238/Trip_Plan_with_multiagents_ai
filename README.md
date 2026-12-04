# TripMate AI

Multi-agent travel planner: **Next.js** UI + **FastAPI** API + **LangGraph** (Groq, Tavily, AviationStack).

**Core loop:** sign up → chat planner (multi-turn) → saved trips on dashboard → export PDF.

## Run

### Option A — Docker Postgres (Day 6)

1. Copy env: `cp .env.docker.example .env` (Windows: `copy .env.docker.example .env`) and add API keys.
2. Start DB: `docker compose up -d db` or `.\scripts\dev.ps1`
3. API + UI as below.

See [docs/week1-day6-docker.md](docs/week1-day6-docker.md).

### Option B — your own `DATABASE_URL`

Use `.env.example`; managed Postgres URLs work with auto `sslmode=require`.

---

**1. API** (port 8000) — project root:

```bash
python app.py
```

Equivalent: `uvicorn tripmate_api.main:app --reload`

**2. Frontend** (port 3000):

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The Next app proxies:

| Frontend URL       | FastAPI              |
|--------------------|----------------------|
| `GET /api/health`  | `GET /health`        |
| `POST /api/travel` | `POST /api/travel`   |

Set `frontend/.env.local` from `.env.local.example` if the API is not on `http://127.0.0.1:8000`.

## API

- `GET /` — service info (JSON)
- `GET /health` — health check
- `POST /api/travel` — body: `{ "message": "...", "thread_id": null | "..." }`
- `GET /docs` — Swagger UI

## Environment (root `.env`)

Copy `.env.example` to `.env`.

`GROQ_API_KEY`, `DATABASE_URL`, `TAVILY_API_KEY`, `AVIATIONSTACK_API_KEY`, `AUTH_JWT_SECRET`

## Auth (Day 1)

- **POST** `/api/auth/register` — `{ "name", "email", "password" }` (password min 8 chars)
- **POST** `/api/auth/login` — `{ "email", "password" }`
- **GET** `/api/auth/me` — `Authorization: Bearer <token>`
- **POST** `/api/travel` — guest OK (no token) or logged-in (Bearer); logged-in plans save to DB

Frontend:

- Marketing: `/`, `/pricing`, `/login`, `/register`
- App (login required): `/dashboard`, `/planner`, `/settings`, `/trips/:id`

## Database (Day 2)

Migrations in `migrations/` run on API startup. See `docs/database-schema.md`.

- **GET** `/api/trips` — list saved plans  
- **GET** `/api/trips/{id}` — trip detail  
- **DELETE** `/api/trips/{id}`  
- **GET** `/api/usage` — plans this month + plan tier  

Successful **POST** `/api/travel` saves/updates a trip and logs `usage_events`.