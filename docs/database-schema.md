# Database schema

PostgreSQL is used for **two concerns**:

| Area | Schema | Purpose |
|------|--------|---------|
| SaaS app data | `app` | Users, trips, usage, subscriptions |
| LangGraph checkpoints | `langgraph` | Conversation state via `PostgresSaver` (`search_path=langgraph`) |

Older dev databases may still have checkpoint tables under `public`; new runs use `langgraph` only.

## `app.users`

- `id` UUID PK  
- `name`, `email` (unique, stored lowercase)  
- `password_hash`  
- `default_origin_iata`  
- `created_at`

## `app.trips`

One row per `(user_id, thread_id)`; updated when the user generates again on the same thread.

- `title` — short line from prompt  
- `prompt`, `answer`  
- `llm_calls`, `metadata` JSONB (flight/hotel/itinerary snippets)  
- `created_at`, `updated_at`

## `app.usage_events`

Metering for future quotas (Free vs Pro).

- `event_type` — e.g. `travel_plan`  
- `units`, `metadata`, `created_at`

## `app.subscriptions`

Placeholder until Stripe (Week 4).

- Default `plan_tier = free`, `status = active` on signup  
- `stripe_customer_id`, `current_period_end` nullable

## `app.schema_migrations`

Tracks applied files in `migrations/*.sql`.

## Indexes

- `trips(user_id, created_at DESC)`  
- `usage_events(user_id, created_at DESC)`  
- `usage_events(user_id, event_type, created_at DESC)`  