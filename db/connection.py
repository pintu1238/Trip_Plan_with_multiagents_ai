import os
from urllib.parse import urlparse

import psycopg
from psycopg.rows import dict_row

_LOCAL_DB_HOSTS = frozenset({"localhost", "127.0.0.1", "::1", "db"})


def get_database_url() -> str:
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise ValueError("DATABASE_URL environment variable is not set.")
    if "sslmode=" not in database_url:
        separator = "&" if "?" in database_url else "?"
        explicit = os.getenv("DATABASE_SSLMODE")
        if explicit:
            sslmode = explicit
        else:
            host = (urlparse(database_url).hostname or "").lower()
            sslmode = "disable" if host in _LOCAL_DB_HOSTS else "require"
        database_url += f"{separator}sslmode={sslmode}"
    return database_url


def connect():
    return psycopg.connect(
        get_database_url(),
        autocommit=True,
        row_factory=dict_row,
    )


def ping_database() -> bool:
    try:
        with connect() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
                cur.fetchone()
        return True
    except Exception:
        return False