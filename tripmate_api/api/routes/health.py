from fastapi import APIRouter

from db.connection import ping_database
from db.langgraph import langgraph_schema_ready, ping_langgraph

router = APIRouter(tags=["health"])


@router.get("/health/live")
async def health_live():
    """Fast liveness check for the frontend (no database round-trips)."""
    return {
        "status": "ok",
        "message": "AI Travel Planner API is running",
    }


@router.get("/health")
async def health_check():
    app_db_ok = ping_database()
    langgraph_ok = ping_langgraph() and langgraph_schema_ready()

    checks = {
        "database": "ok" if app_db_ok else "unavailable",
        "langgraph": "ok" if langgraph_ok else "unavailable",
    }
    all_ok = app_db_ok and langgraph_ok
    status_value = "ok" if all_ok else "degraded"

    return {
        "status": status_value,
        "message": "AI Travel Planner API is running",
        "checks": checks,
        # Backward compatible field for the frontend
        "database": checks["database"],
    }