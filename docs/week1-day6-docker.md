# Week 1 — Day 6 (Docker & local dev)

## Quick start (recommended)

**Windows**

```powershell
.\scripts\dev.ps1
python app.py
```

Another terminal:

```powershell
cd frontend
npm run dev
```

**Linux / macOS**

```bash
chmod +x scripts/dev.sh
./scripts/dev.sh
python app.py
```

## What runs in Docker

| Service | Default | Command |
|---------|---------|---------|
| `db` (Postgres 16) | Yes | `docker compose up -d db` |
| `api` | No (profile `full`) | `docker compose --profile full up -d --build` |

Data volume: `tripmate_pgdata`.

## Connection string

```env
DATABASE_URL=postgresql://tripmate:tripmate@localhost:5432/tripmate
```

Local hosts use `sslmode=disable` automatically (see `db/connection.py`). Override with `DATABASE_SSLMODE=require` for remote DBs.

## API in Docker

Requires `.env` with `GROQ_API_KEY`, `TAVILY_API_KEY`, etc.

```bash
docker compose --profile full up -d --build
```

API listens on `http://0.0.0.0:8000`. Frontend on the host still uses `next.config.ts` rewrites to `http://127.0.0.1:8000`.

## Stop

```bash
docker compose down
```

Remove data: `docker compose down -v`