from pydantic import BaseModel, Field


class TripSummary(BaseModel):
    id: str
    thread_id: str
    title: str
    prompt: str
    llm_calls: int
    created_at: str
    updated_at: str


class TripDetail(TripSummary):
    answer: str | None = None
    metadata: dict = Field(default_factory=dict)


class UsageSummary(BaseModel):
    travel_plans_this_month: int
    plan_tier: str