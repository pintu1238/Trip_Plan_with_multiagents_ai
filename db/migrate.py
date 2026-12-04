from pathlib import Path

from db.connection import connect

MIGRATIONS_DIR = Path(__file__).resolve().parent.parent / "migrations"


def run_migrations() -> None:
    migration_files = sorted(MIGRATIONS_DIR.glob("*.sql"))
    if not migration_files:
        return

    bootstrap = MIGRATIONS_DIR / "000_app_meta.sql"
    with connect() as conn:
        with conn.cursor() as cur:
            if bootstrap.exists():
                cur.execute(bootstrap.read_text(encoding="utf-8"))
                cur.execute(
                    """
                    INSERT INTO app.schema_migrations (version)
                    VALUES ('000_app_meta')
                    ON CONFLICT (version) DO NOTHING
                    """
                )

            cur.execute("SELECT version FROM app.schema_migrations")
            applied = {row["version"] for row in cur.fetchall()}

            for path in migration_files:
                version = path.stem
                if version in applied:
                    continue
                sql = path.read_text(encoding="utf-8")
                cur.execute(sql)
                cur.execute(
                    """
                    INSERT INTO app.schema_migrations (version)
                    VALUES (%s)
                    ON CONFLICT (version) DO NOTHING
                    """,
                    (version,),
                )