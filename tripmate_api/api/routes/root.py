from fastapi import APIRouter

router = APIRouter(tags=["meta"])


@router.get("/")
async def root():
    return {
        "service": "TripMate AI API",
        "endpoints": {
            "health": "GET /health",
            "register": "POST /api/auth/register",
            "login": "POST /api/auth/login",
            "me": "GET /api/auth/me",
            "travel": "POST /api/travel",
            "trips": "GET /api/trips",
            "usage": "GET /api/usage",
            "docs": "GET /docs",
        },
    }