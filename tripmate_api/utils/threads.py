import uuid

from fastapi import HTTPException, status


def user_owns_thread(user_id: str, thread_id: str) -> bool:
    prefix = f"user_{user_id}_"
    return thread_id.startswith(prefix)


def normalize_thread_id(user_id: str, thread_id: str | None) -> str:
    if not thread_id:
        return f"user_{user_id}_{uuid.uuid4().hex}"
    if not user_owns_thread(user_id, thread_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This conversation belongs to another account.",
        )
    return thread_id


def guest_owns_thread(thread_id: str) -> bool:
    return thread_id.startswith("guest_")


def normalize_guest_thread_id(thread_id: str | None) -> str:
    if not thread_id:
        return f"guest_{uuid.uuid4().hex}"
    if not guest_owns_thread(thread_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid guest conversation.",
        )
    return thread_id