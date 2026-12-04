from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str
    groq_api_key: str
    groq_model: str = "llama-3.1-70b-versatile"
    auth_jwt_secret: str = "dev-only-insecure-jwt-secret"
    auth_jwt_expire_hours: int = 168
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    api_host: str = "127.0.0.1"
    api_port: int = Field(default=8000, ge=1, le=65535)

    @property
    def cors_origin_list(self) -> list[str]:
        return [part.strip() for part in self.cors_origins.split(",") if part.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()