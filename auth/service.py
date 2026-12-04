from typing import Any

from fastapi import HTTPException, status

from auth.database import connect
from auth.security import hash_password, verify_password
from db.usage import ensure_subscription


def _row_to_public(row: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": str(row["id"]),
        "name": row["name"],
        "email": row["email"],
        "default_origin_iata": row["default_origin_iata"],
        "created_at": row["created_at"].isoformat()
        if hasattr(row["created_at"], "isoformat")
        else str(row["created_at"]),
    }


def register_user(*, name: str, email: str, password: str) -> dict[str, Any]:
    email_norm = email.strip().lower()
    password_hash = hash_password(password)

    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id FROM app.users WHERE email = %s
                """,
                (email_norm,),
            )
            if cur.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="An account with this email already exists.",
                )

            cur.execute(
                """
                INSERT INTO app.users (name, email, password_hash)
                VALUES (%s, %s, %s)
                RETURNING id, name, email, default_origin_iata, created_at
                """,
                (name.strip(), email_norm, password_hash),
            )
            row = cur.fetchone()
            if not row:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Could not create user.",
                )
            user = _row_to_public(row)
            ensure_subscription(user["id"])
            return user


def authenticate_user(*, email: str, password: str) -> dict[str, Any]:
    email_norm = email.strip().lower()

    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, name, email, password_hash, default_origin_iata, created_at
                FROM app.users
                WHERE email = %s
                """,
                (email_norm,),
            )
            row = cur.fetchone()

    if not row or not verify_password(password, row["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    user = _row_to_public(row)
    ensure_subscription(user["id"])
    return user


def update_user_profile(
    *,
    user_id: str,
    name: str | None = None,
    default_origin_iata: str | None = None,
) -> dict[str, Any]:
    if not name and not default_origin_iata:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No profile fields to update.",
        )

    origin = default_origin_iata.strip().upper() if default_origin_iata else None

    with connect() as conn:
        with conn.cursor() as cur:
            if name is not None and origin is not None:
                cur.execute(
                    """
                    UPDATE app.users
                    SET name = %s, default_origin_iata = %s
                    WHERE id = %s
                    RETURNING id, name, email, default_origin_iata, created_at
                    """,
                    (name.strip(), origin, user_id),
                )
            elif name is not None:
                cur.execute(
                    """
                    UPDATE app.users
                    SET name = %s
                    WHERE id = %s
                    RETURNING id, name, email, default_origin_iata, created_at
                    """,
                    (name.strip(), user_id),
                )
            else:
                cur.execute(
                    """
                    UPDATE app.users
                    SET default_origin_iata = %s
                    WHERE id = %s
                    RETURNING id, name, email, default_origin_iata, created_at
                    """,
                    (origin, user_id),
                )
            row = cur.fetchone()
            if not row:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="User not found.",
                )
            return _row_to_public(row)


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, name, email, default_origin_iata, created_at
                FROM app.users
                WHERE id = %s
                """,
                (user_id,),
            )
            row = cur.fetchone()
            if not row:
                return None
            return _row_to_public(row)