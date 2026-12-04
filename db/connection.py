import os
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

import psycopg
from psycopg.rows import dict_row

_LOCAL_DB_HOSTS = frozenset({"localhost", "127.0.0.1", "::1", "db"})


def get_database_url() -> str:
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise ValueError("DATABASE_URL environment variable is not set.")

    parsed = urlparse(database_url)
    query = dict(parse_qsl(parsed.query, keep_blank_values=True))
    if "sslmode" not in query:
        explicit = os.getenv("DATABASE_SSLMODE")
        if explicit:
            sslmode = explicit
        else:
            host = (parsed.hostname or "").lower()
            sslmode = "disable" if host in _LOCAL_DB_HOSTS else "require"
        query["sslmode"] = sslmode

    return urlunparse(parsed._replace(query=urlencode(query)))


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