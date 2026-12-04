# Architecture decisions

| Topic | Choice (Day 1) |
|-------|----------------|
| Auth | Email + password, bcrypt hash, JWT bearer tokens |
| User data | PostgreSQL schema `app.*` (users, trips, usage, subscriptions) |
| Migrations | Ordered SQL files + `app.schema_migrations` |
| LangGraph state | Postgres `langgraph` schema (isolated from `app`) |
| API layout | `tripmate_api/` routers + `services/` (Day 3 refactor) |
| Config | `pydantic-settings` via `tripmate_api.config.Settings` |
| OAuth (Google/GitHub) | Deferred — Week 2+ optional |