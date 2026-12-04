# Deploy TripMate AI

## Option A — Render (public URL, recommended)

1. Push this repo to GitHub (already at `origin`).
2. Open [Render Dashboard](https://dashboard.render.com/) → **New** → **Blueprint**.
3. Connect the GitHub repo and apply `render.yaml`.
4. When prompted, set **sync: false** secrets on **tripmate-api**:
   - `DATABASE_URL` (Neon/Supabase/Railway Postgres URL)
   - `GROQ_API_KEY`, `TAVILY_API_KEY`, `AVIATION_STACK_API_KEY`
   - Optional: `GROQ_MODEL`, `DEFAULT_ORIGIN_IATA`
5. Wait for both services to go green. Open **tripmate-web** URL.

`AUTH_JWT_SECRET` and cross-service `CORS_ORIGINS` / `API_URL` are wired by the blueprint.

## Option B — Docker on a server (or local)

Start Docker Desktop, then from the repo root:

```powershell
docker compose --profile full up -d --build
```

| Service | URL |
|---------|-----|
| UI | http://localhost:3000 |
| API | http://localhost:8000 |
| Swagger | http://localhost:8000/docs |

Requires a root `.env` with the same keys as `.env.example`. Compose sets `DATABASE_URL` to the bundled Postgres unless you override it.

## Option C — Split hosting

| Part | Host | Env |
|------|------|-----|
| `frontend/` | Vercel / Netlify | Build: `API_URL=https://your-api-host` |
| API (`Dockerfile.api`) | Railway / Fly / Render | All root `.env` keys + `CORS_ORIGINS=https://your-frontend-host` |

Use `GET /health` (not just `/health/live`) to confirm database and LangGraph checkpoints.

## Notes

- `/api/travel` can run 30–120s; avoid short serverless timeouts on the API.
- Migrations run automatically when the API starts.