from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse

from db.schemas import TripDetail, TripSummary, UsageSummary
from db.trips import (
    delete_trip_for_user,
    get_trip_by_thread,
    get_trip_for_user,
    list_trips_for_user,
)
from db.usage import usage_summary
from tripmate_api.deps import get_current_user

router = APIRouter(tags=["trips"])


@router.get("/api/trips/by-thread/{thread_id}")
async def get_trip_for_thread(
    thread_id: str,
    current_user: dict = Depends(get_current_user),
):
    from tripmate_api.utils.threads import user_owns_thread

    if not user_owns_thread(current_user["id"], thread_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Invalid thread.")
    trip = get_trip_by_thread(user_id=current_user["id"], thread_id=thread_id)
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found.")
    return JSONResponse(content={"success": True, "trip": TripDetail(**trip).model_dump()})


@router.get("/api/trips")
async def list_trips(current_user: dict = Depends(get_current_user)):
    trips = list_trips_for_user(current_user["id"])
    return JSONResponse(
        content={
            "success": True,
            "trips": [TripSummary(**t).model_dump() for t in trips],
        }
    )


@router.get("/api/trips/{trip_id}")
async def get_trip(trip_id: str, current_user: dict = Depends(get_current_user)):
    trip = get_trip_for_user(user_id=current_user["id"], trip_id=trip_id)
    if not trip:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found.")
    return JSONResponse(content={"success": True, "trip": TripDetail(**trip).model_dump()})


@router.delete("/api/trips/{trip_id}")
async def remove_trip(trip_id: str, current_user: dict = Depends(get_current_user)):
    deleted = delete_trip_for_user(user_id=current_user["id"], trip_id=trip_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Trip not found.")
    return JSONResponse(content={"success": True})


@router.get("/api/usage")
async def get_usage(current_user: dict = Depends(get_current_user)):
    summary = usage_summary(current_user["id"])
    return JSONResponse(
        content={
            "success": True,
            "usage": UsageSummary(**summary).model_dump(),
        }
    )