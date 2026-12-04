import traceback

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from auth.schemas import LoginRequest, ProfileUpdateRequest, RegisterRequest
from auth.service import authenticate_user, register_user, update_user_profile
from tripmate_api.deps import get_current_user
from tripmate_api.services.auth_service import build_auth_response

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register")
async def register(body: RegisterRequest):
    try:
        user = register_user(
            name=body.name,
            email=body.email,
            password=body.password,
        )
        payload = build_auth_response(user)
        return JSONResponse(content=payload.model_dump())
    except Exception as e:
        from fastapi import HTTPException

        if isinstance(e, HTTPException):
            raise
        print("REGISTER ERROR:", e)
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={"success": False, "error": "Registration failed."},
        )


@router.post("/login")
async def login(body: LoginRequest):
    user = authenticate_user(email=body.email, password=body.password)
    payload = build_auth_response(user)
    return JSONResponse(content=payload.model_dump())


@router.get("/me")
async def me(current_user: dict = Depends(get_current_user)):
    return JSONResponse(content={"success": True, "user": current_user})


@router.patch("/profile")
async def update_profile(
    body: ProfileUpdateRequest,
    current_user: dict = Depends(get_current_user),
):
    user = update_user_profile(
        user_id=current_user["id"],
        name=body.name,
        default_origin_iata=body.default_origin_iata,
    )
    return JSONResponse(content={"success": True, "user": user})