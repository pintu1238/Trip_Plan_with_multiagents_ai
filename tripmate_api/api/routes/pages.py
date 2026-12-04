from fastapi import APIRouter
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field

from db.contact import save_contact_message

router = APIRouter(tags=["pages"])


@router.get("/api/about")
async def about_us():
    return JSONResponse(
        content={
            "success": True,
            "about": {
                "name": "TripMate AI",
                "tagline": "Multi-agent travel planning for everyone",
                "mission":
                    "TripMate AI turns one message into flights, stays, and a day-by-day plan — "
                    "using specialized LangGraph agents and live search tools, written so anyone can read it.",
                "founded_note": (
                    "We built the stack end to end: Next.js for the experience, FastAPI and PostgreSQL "
                    "for accounts and trips, Groq for fast reasoning, and AviationStack plus Tavily for real-world context."
                ),
                "values": [
                    "Guest-first — open the planner and go; sign up only when you want saved trips",
                    "Honest AI — simple plans, no jargon; we flag when live data does not match your route",
                    "Privacy — guest chats stay in your browser until you choose to create an account",
                    "Iteration — we ship, listen, and refine destinations and prompts every week",
                ],
            },
        }
    )


class ContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    subject: str = Field(min_length=1, max_length=255)
    message: str = Field(min_length=10, max_length=5000)


@router.post("/api/contact")
async def contact_us(body: ContactRequest):
    record = save_contact_message(
        name=body.name,
        email=body.email,
        subject=body.subject,
        message=body.message,
    )
    return JSONResponse(
        content={
            "success": True,
            "message": "Thank you! We received your message and will get back to you soon.",
            "ticket": record,
        }
    )