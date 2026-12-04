import asyncio
import logging
from contextlib import asynccontextmanager

from dotenv import load_dotenv

load_dotenv()

from db.migrate import run_migrations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from tripmate_api.api.routes import auth, health, pages, root, travel, trips
from tripmate_api.config import get_settings


logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    async def _run_migrations() -> None:
        try:
            await asyncio.to_thread(run_migrations)
        except Exception:
            logger.exception("Database migrations failed during startup")

    migration_task = asyncio.create_task(_run_migrations())
    yield
    migration_task.cancel()


def create_app() -> FastAPI:
    settings = get_settings()
    application = FastAPI(
        title="TripMate AI",
        description="LangGraph Multi-Agent Travel Planner API (Next.js frontend)",
        version="1.1.0",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(root.router)
    application.include_router(health.router)
    application.include_router(auth.router)
    application.include_router(trips.router)
    application.include_router(travel.router)
    application.include_router(pages.router)

    return application


app = create_app()