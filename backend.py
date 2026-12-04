import os
import certifi
from concurrent.futures import ThreadPoolExecutor
from dotenv import load_dotenv

load_dotenv()

os.environ["SSL_CERT_FILE"] = certifi.where()
os.environ["REQUESTS_CA_BUNDLE"] = certifi.where()

from typing import TypedDict, Annotated
import operator
import uuid

from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.postgres import PostgresSaver
from db.langgraph import connect_langgraph
from langchain_core.messages import (
    AnyMessage,
    HumanMessage,
    AIMessage,
    SystemMessage,
)

from langchain_groq import ChatGroq
from tools.tavily_tool import tavily_search
from tools.flight_tool import search_flights

def _require_groq_api_key() -> str:
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        raise ValueError("GROQ_API_KEY environment variable is not set.")
    return key


def get_groq_model() -> str:
    return os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")


GROQ_MODEL_FALLBACKS = (
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
    "qwen/qwen3.8-27b",
)


def _groq_model_candidates() -> list[str]:
    seen: set[str] = set()
    ordered: list[str] = []
    for name in (get_groq_model(), *GROQ_MODEL_FALLBACKS):
        name = (name or "").strip()
        if not name or name in seen:
            continue
        seen.add(name)
        ordered.append(name)
    return ordered


def _clip_text(text: str, max_chars: int = 2800) -> str:
    text = (text or "").strip()
    if len(text) <= max_chars:
        return text
    return text[: max_chars - 48] + "\n\n…(trimmed for API token limits)…"


_llm_cache: dict[str, ChatGroq] = {}


def get_llm(model: str | None = None) -> ChatGroq:
    model_id = (model or get_groq_model()).strip()
    if model_id not in _llm_cache:
        _llm_cache[model_id] = ChatGroq(
            model=model_id,
            api_key=_require_groq_api_key(),
            temperature=0.4,
        )
    return _llm_cache[model_id]


def invoke_llm(messages: list):
    last_error: Exception | None = None
    for model_id in _groq_model_candidates():
        try:
            return get_llm(model_id).invoke(messages)
        except Exception as exc:
            last_error = exc
            err = str(exc).lower()
            retryable = any(
                token in err
                for token in (
                    "decommissioned",
                    "model_not_found",
                    "does not exist",
                    "no longer supported",
                    "too large",
                    "413",
                    "tokens per minute",
                )
            )
            if retryable:
                continue
            raise
    if last_error:
        raise last_error
    raise RuntimeError("No Groq model available.")


class TravelState(TypedDict):
    messages: Annotated[list[AnyMessage], operator.add]
    user_query: str
    origin_iata: str
    flight_results: str
    hotel_results: str
    itinerary: str
    llm_calls: int


def search_agent(state: TravelState):
    """Flight + hotel lookups in parallel (tools), then one combined update."""
    query = state["user_query"]
    origin = state.get("origin_iata") or os.getenv("DEFAULT_ORIGIN_IATA", "DEL")

    flight_data = ""
    hotel_results = ""
    errors: list[str] = []

    with ThreadPoolExecutor(max_workers=2) as pool:
        flight_future = pool.submit(search_flights, query, 10, origin)
        hotel_future = pool.submit(tavily_search, f"Best hotels for {query}")
        try:
            flight_data = flight_future.result()
        except Exception as exc:
            flight_data = f"Flight search failed: {exc}"
            errors.append("flights")
        try:
            hotel_results = hotel_future.result()
        except Exception as exc:
            hotel_results = f"Hotel search failed: {exc}"
            errors.append("hotels")

    status = "Search complete (flights + hotels)."
    if errors:
        status += f" Partial data — issues: {', '.join(errors)}."

    return {
        "flight_results": flight_data,
        "hotel_results": hotel_results,
        "messages": [AIMessage(content=status)],
        "llm_calls": state.get("llm_calls", 0),
    }


def itinerary_agent(state: TravelState):
    prompt = f"""
Write a travel plan a normal person can skim in 2 minutes.

User request:
{state['user_query']}

Flight tool output (may be incomplete or wrong route — explain briefly if so):
{_clip_text(state.get('flight_results', ''), 2400)}

Hotel search output:
{_clip_text(state.get('hotel_results', ''), 2400)}

Format rules (strict):
- Plain, friendly English. Short sentences.
- Use ONLY these sections as ## headings (in order):
  ## Trip snapshot
  ## Flights
  ## Hotels
  ## Day by day
  ## Budget
  ## Tips
- NO markdown tables. Do not use the | pipe character.
- Use bullet lists (-) only. Max 3 flight ideas and 3 hotels.
- Day by day: one bullet per day, e.g. "**Day 1:** Morning — … Afternoon — …"
- Budget: 4–5 bullets with rounded INR (or sensible currency).
- If tool flights do not match the destination, say that in one sentence under Flights, then suggest what to book.
- Keep the whole answer under 900 words.
"""

    response = invoke_llm(
        [
            SystemMessage(
                content=(
                    "You are TripMate AI. You write simple, scannable trip plans for non-experts. "
                    "Never use tables or pipes. Never paste raw API or JSON."
                )
            ),
            HumanMessage(content=prompt),
        ]
    )

    return {
        "itinerary": response.content,
        "messages": [AIMessage(content="Itinerary draft ready.")],
        "llm_calls": state.get("llm_calls", 0) + 1,
    }


def final_agent(state: TravelState):
    """User-facing answer only — no raw tool dumps."""
    itinerary = _clip_text(state.get("itinerary", ""), 6000).strip()

    if not itinerary:
        itinerary = (
            "We could not build a full itinerary. Try a shorter prompt "
            "or check that GROQ_API_KEY and tool keys are set."
        )

    answer = f"""# Your TripMate plan

{itinerary}

---

_Prices and seats change — confirm flights and hotels before you pay._
"""

    return {
        "messages": [AIMessage(content=answer)],
        "llm_calls": state.get("llm_calls", 0),
    }


graph = StateGraph(TravelState)

graph.add_node("search_agent", search_agent)
graph.add_node("itinerary_agent", itinerary_agent)
graph.add_node("final_agent", final_agent)

graph.add_edge(START, "search_agent")
graph.add_edge("search_agent", "itinerary_agent")
graph.add_edge("itinerary_agent", "final_agent")
graph.add_edge("final_agent", END)

_travel_graph = None
_checkpointer_conn = None


def _get_travel_graph():
    global _travel_graph, _checkpointer_conn
    if _travel_graph is not None:
        return _travel_graph

    _checkpointer_conn = connect_langgraph()
    checkpointer = PostgresSaver(_checkpointer_conn)
    checkpointer.setup()
    _travel_graph = graph.compile(checkpointer=checkpointer)
    return _travel_graph


def run_travel_agent(
    user_input: str,
    thread_id: str | None = None,
    *,
    origin_iata: str | None = None,
):
    if not thread_id:
        thread_id = f"user_{uuid.uuid4().hex}"

    origin = (origin_iata or os.getenv("DEFAULT_ORIGIN_IATA", "DEL")).strip().upper()

    config = {"configurable": {"thread_id": thread_id}}

    travel_graph = _get_travel_graph()
    try:
        result = travel_graph.invoke(
            {
                "messages": [HumanMessage(content=user_input)],
                "user_query": user_input,
                "origin_iata": origin,
            },
            config=config,
        )
    except Exception as exc:
        err_text = str(exc)
        low = err_text.lower()
        if any(
            token in low
            for token in ("decommissioned", "model_not_found", "does not exist", "no groq model")
        ):
            raise RuntimeError(
                f"Groq model error ({get_groq_model()}). "
                "Set GROQ_MODEL in .env — e.g. openai/gpt-oss-20b or openai/gpt-oss-120b."
            ) from exc
        if "too large" in low or "413" in err_text:
            raise RuntimeError(
                "Travel plan request was too large for your Groq tier. "
                "Try a shorter trip prompt, or set GROQ_MODEL=openai/gpt-oss-20b in .env."
            ) from exc
        raise

    final_answer = result["messages"][-1].content

    return {
        "thread_id": thread_id,
        "answer": final_answer,
        "flight_results": result.get("flight_results", ""),
        "hotel_results": result.get("hotel_results", ""),
        "itinerary": result.get("itinerary", ""),
        "llm_calls": result.get("llm_calls", 0),
        "agents_run": ["search_agent", "itinerary_agent", "final_agent"],
    }