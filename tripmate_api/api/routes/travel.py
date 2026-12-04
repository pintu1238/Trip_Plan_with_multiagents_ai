import traceback

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from tripmate_api.deps import get_optional_user
from tripmate_api.services.travel_service import execute_travel_plan

router = APIRouter(prefix="/api", tags=["travel"])


class TravelRequest(BaseModel):
    message: str
    thread_id: str | None = None


@router.post("/travel")
async def travel_planner(
    request_data: TravelRequest,
    current_user: dict | None = Depends(get_optional_user),
):
    try:
        if not request_data.message.strip():
            return JSONResponse(
                status_code=400,
                content={
                    "success": False,
                    "error": "Message cannot be empty.",
                },
            )

        payload = execute_travel_plan(
            user=current_user,
            message=request_data.message,
            thread_id=request_data.thread_id,
            origin_iata=current_user.get("default_origin_iata") if current_user else None,
        )
        return JSONResponse(content=payload)

    except HTTPException:
        raise
    except Exception as e:
        print("ERROR:", e)
        traceback.print_exc()
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": str(e),
            },
        )