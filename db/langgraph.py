import psycopg
from psycopg.rows import dict_row

from db.connection import connect, get_database_url


def connect_langgraph():
    """Dedicated connection for LangGraph PostgresSaver (search_path=langgraph)."""
    return psycopg.connect(
        get_database_url(),
        autocommit=True,
        row_factory=dict_row,
        options="-c search_path=langgraph",
    )


def ping_langgraph() -> bool:
    try:
        with connect_langgraph() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
                cur.fetchone()
        return True
    except Exception:
        return False


def langgraph_schema_ready() -> bool:
    try:
        with connect() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    SELECT EXISTS (
                        SELECT 1
                        FROM information_schema.schemata
                        WHERE schema_name = 'langgraph'
                    ) AS ok
                    """
                )
                row = cur.fetchone()
                return bool(row and row["ok"])
    except Exception:
        return False