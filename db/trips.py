import json
from typing import Any

from fastapi import HTTPException, status

from db.connection import connect


def _title_from_prompt(prompt: str, max_len: int = 80) -> str:
    one_line = " ".join(prompt.split())
    if len(one_line) <= max_len:
        return one_line
    return one_line[: max_len - 1].rstrip() + "…"


def _trip_summary(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": str(row["id"]),
        "thread_id": row["thread_id"],
        "title": row["title"],
        "prompt": row["prompt"],
        "llm_calls": row["llm_calls"],
        "created_at": row["created_at"].isoformat()
        if hasattr(row["created_at"], "isoformat")
        else str(row["created_at"]),
        "updated_at": row["updated_at"].isoformat()
        if hasattr(row["updated_at"], "isoformat")
        else str(row["updated_at"]),
    }


def _trip_detail(row: dict[str, Any]) -> dict[str, Any]:
    base = _trip_summary(row)
    base["answer"] = row.get("answer")
    base["metadata"] = row.get("metadata") or {}
    return base


def upsert_trip_from_plan(
    *,
    user_id: str,
    thread_id: str,
    prompt: str,
    answer: str,
    llm_calls: int,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    title = _title_from_prompt(prompt)
    meta = metadata or {}

    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO app.trips (
                    user_id, thread_id, title, prompt, answer, llm_calls, metadata
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s::jsonb)
                ON CONFLICT (user_id, thread_id) DO UPDATE SET
                    title = EXCLUDED.title,
                    prompt = EXCLUDED.prompt,
                    answer = EXCLUDED.answer,
                    llm_calls = EXCLUDED.llm_calls,
                    metadata = EXCLUDED.metadata,
                    updated_at = NOW()
                RETURNING id, user_id, thread_id, title, prompt, answer,
                          llm_calls, metadata, created_at, updated_at
                """,
                (user_id, thread_id, title, prompt, answer, llm_calls, json.dumps(meta)),
            )
            row = cur.fetchone()
            if not row:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Could not save trip.",
                )
            return _trip_detail(row)


def list_trips_for_user(user_id: str, *, limit: int = 50) -> list[dict[str, Any]]:
    limit = min(max(limit, 1), 100)
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, thread_id, title, prompt, llm_calls, created_at, updated_at
                FROM app.trips
                WHERE user_id = %s
                ORDER BY updated_at DESC
                LIMIT %s
                """,
                (user_id, limit),
            )
            rows = cur.fetchall()
            return [_trip_summary(row) for row in rows]


def get_trip_by_thread(*, user_id: str, thread_id: str) -> dict[str, Any] | None:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, user_id, thread_id, title, prompt, answer, llm_calls,
                       metadata, created_at, updated_at
                FROM app.trips
                WHERE user_id = %s AND thread_id = %s
                """,
                (user_id, thread_id),
            )
            row = cur.fetchone()
            if not row:
                return None
            return _trip_detail(row)


def get_trip_for_user(*, user_id: str, trip_id: str) -> dict[str, Any] | None:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, user_id, thread_id, title, prompt, answer, llm_calls,
                       metadata, created_at, updated_at
                FROM app.trips
                WHERE id = %s AND user_id = %s
                """,
                (trip_id, user_id),
            )
            row = cur.fetchone()
            if not row:
                return None
            return _trip_detail(row)


def delete_trip_for_user(*, user_id: str, trip_id: str) -> bool:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                DELETE FROM app.trips
                WHERE id = %s AND user_id = %s
                RETURNING id
                """,
                (trip_id, user_id),
            )
            row = cur.fetchone()
            return row is not None