from db.connection import connect


def save_contact_message(*, name: str, email: str, subject: str, message: str) -> dict:
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO app.contact_messages (name, email, subject, message)
                VALUES (%s, %s, %s, %s)
                RETURNING id, name, email, subject, created_at
                """,
                (name.strip(), email.strip().lower(), subject.strip(), message.strip()),
            )
            row = cur.fetchone()
            return {
                "id": str(row["id"]),
                "name": row["name"],
                "email": row["email"],
                "subject": row["subject"],
                "created_at": row["created_at"].isoformat(),
            }