from auth.schemas import AuthResponse, UserPublic
from auth.security import create_access_token


def build_auth_response(user: dict) -> AuthResponse:
    token, expire_hours = create_access_token(user_id=user["id"], email=user["email"])
    return AuthResponse(
        access_token=token,
        expires_in_hours=expire_hours,
        user=UserPublic(**user),
    )