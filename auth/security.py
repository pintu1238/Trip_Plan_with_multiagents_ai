import os
from datetime import UTC, datetime, timedelta
from typing import Any

import bcrypt
import jwt


def _jwt_secret() -> str:
    secret = os.getenv("AUTH_JWT_SECRET")
    if not secret:
        secret = "dev-only-insecure-jwt-secret"
    return secret


def _jwt_expire_hours() -> int:
    raw = os.getenv("AUTH_JWT_EXPIRE_HOURS", "168")
    try:
        return max(1, int(raw))
    except ValueError:
        return 168


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), password_hash.encode("utf-8"))
    except (ValueError, TypeError):
        return False


def create_access_token(*, user_id: str, email: str) -> tuple[str, int]:
    expire_hours = _jwt_expire_hours()
    expires_at = datetime.now(UTC) + timedelta(hours=expire_hours)
    payload: dict[str, Any] = {
        "sub": user_id,
        "email": email,
        "exp": expires_at,
        "iat": datetime.now(UTC),
    }
    token = jwt.encode(payload, _jwt_secret(), algorithm="HS256")
    return token, expire_hours


def decode_access_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, _jwt_secret(), algorithms=["HS256"])