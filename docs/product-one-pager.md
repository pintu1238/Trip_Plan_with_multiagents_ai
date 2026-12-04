# TripMate AI — Product (SaaS)

## One-liner
Multi-agent AI travel planner: flights, hotels, and day-by-day itineraries in one request.

## Users (v1)
- **Registered user** — name, email, password; uses the planner after login.

## Core flow (current)
1. Sign up → Log in  
2. Ask for a trip → AI generates plan (PDF export)  
3. Conversation thread saved via LangGraph checkpoints  

## Plans (planned)
| Tier | Trips / month (draft) |
|------|------------------------|
| Free | 3 |
| Pro  | 50 |

Billing (Stripe) — later weeks.

## Stack
Next.js · FastAPI · LangGraph · PostgreSQL · Groq