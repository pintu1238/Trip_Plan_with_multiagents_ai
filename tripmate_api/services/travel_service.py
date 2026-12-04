import os

from db.trips import upsert_trip_from_plan
from db.usage import log_usage_event
from tripmate_api.utils.threads import normalize_guest_thread_id, normalize_thread_id


def execute_travel_plan(
    *,
    user: dict | None,
    message: str,
    thread_id: str | None,
    origin_iata: str | None = None,
) -> dict:
    user_message = message.strip()
    default_origin = (origin_iata or os.getenv("DEFAULT_ORIGIN_IATA", "DEL")).strip().upper()

    if user:
        normalized_thread = normalize_thread_id(user["id"], thread_id)
        origin = user.get("default_origin_iata") or default_origin
        mode = "user"
    else:
        normalized_thread = normalize_guest_thread_id(thread_id)
        origin = default_origin
        mode = "guest"

    from backend import run_travel_agent

    result = run_travel_agent(
        user_input=user_message,
        thread_id=normalized_thread,
        origin_iata=origin,
    )

    base_payload = {
        "success": True,
        "mode": mode,
        "saved": False,
        "thread_id": result["thread_id"],
        "answer": result["answer"],
        "flight_results": result.get("flight_results", ""),
        "hotel_results": result.get("hotel_results", ""),
        "itinerary": result.get("itinerary", ""),
        "llm_calls": result.get("llm_calls", 0),
        "agents_run": result.get("agents_run", []),
    }

    if not user:
        return base_payload

    trip = upsert_trip_from_plan(
        user_id=user["id"],
        thread_id=result["thread_id"],
        prompt=user_message,
        answer=result["answer"],
        llm_calls=result.get("llm_calls", 0),
        metadata={
            "flight_results": result.get("flight_results", ""),
            "hotel_results": result.get("hotel_results", ""),
            "itinerary": result.get("itinerary", ""),
        },
    )

    log_usage_event(
        user_id=user["id"],
        event_type="travel_plan",
        units=1,
        metadata={"llm_calls": result.get("llm_calls", 0), "trip_id": trip["id"]},
    )

    base_payload["saved"] = True
    base_payload["trip_id"] = trip["id"]
    return base_payload