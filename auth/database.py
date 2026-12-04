from db.connection import connect, get_database_url, ping_database
from db.migrate import run_migrations


def init_app_schema() -> None:
    run_migrations()


__all__ = ["connect", "get_database_url", "ping_database", "init_app_schema"]