# SQL migrations

Files run in **filename sort order** on API startup (`db.migrate.run_migrations`).

| File | Purpose |
|------|---------|
| `000_app_meta.sql` | `app.schema_migrations` |
| `001_app_users.sql` | `app.users` |
| `002_app_core.sql` | `trips`, `usage_events`, `subscriptions` |
| `003_langgraph_schema.sql` | `langgraph` schema for LangGraph checkpoints |
| `004_contact_messages.sql` | contact form submissions |

Add `003_*.sql` for the next change. Do not edit applied migrations in production; add a new file instead.

Manual run (optional):

```bash
python -c "from dotenv import load_dotenv; load_dotenv(); from db.migrate import run_migrations; run_migrations()"
```