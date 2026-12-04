"""CLI entrypoint — application lives in `tripmate_api.main`."""

import uvicorn

from tripmate_api.config import get_settings
from tripmate_api.main import app

__all__ = ["app"]

if __name__ == "__main__":
    settings = get_settings()
    uvicorn.run(
        "tripmate_api.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=True,
    )