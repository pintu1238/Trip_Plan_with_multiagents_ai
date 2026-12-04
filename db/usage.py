from typing import Any

import json

from db.connection import connect


def ensure_subscription(user_id: str) -> None:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO app.subscriptions (user_id, plan_tier, status)
                VALUES (%s, 'free', 'active')
                ON CONFLICT (user_id) DO NOTHING
                """,
                (user_id,),
            )


def log_usage_event(
    *,
    user_id: str,
    event_type: str,
    units: int = 1,
    metadata: dict[str, Any] | None = None,
) -> None:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO app.usage_events (user_id, event_type, units, metadata)
                VALUES (%s, %s, %s, %s::jsonb)
                """,
                (user_id, event_type, units, json.dumps(metadata or {})),
            )


def count_travel_plans_this_month(user_id: str) -> int:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT COALESCE(SUM(units), 0) AS total
                FROM app.usage_events
                WHERE user_id = %s
                  AND event_type = 'travel_plan'
                  AND created_at >= date_trunc('month', NOW() AT TIME ZONE 'UTC')
                """,
                (user_id,),
            )
            row = cur.fetchone()
            return int(row["total"]) if row else 0


def get_user_plan_tier(user_id: str) -> str:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT plan_tier FROM app.subscriptions
                WHERE user_id = %s
                """,
                (user_id,),
            )
            row = cur.fetchone()
            if not row:
                ensure_subscription(user_id)
                return "free"
            return row["plan_tier"]


def usage_summary(user_id: str) -> dict[str, Any]:
    return {
        "travel_plans_this_month": count_travel_plans_this_month(user_id),
        "plan_tier": get_user_plan_tier(user_id),
    }