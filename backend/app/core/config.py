from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache
from typing import Any
from pydantic import field_validator
import json


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True)

    APP_ENV: str = "development"
    APP_SECRET_KEY: str = "dev-secret-key-change-in-production-32chars"
    APP_DEBUG: bool = False

    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/posesnap"
    REDIS_URL: str = "redis://localhost:6379/0"

    GEMINI_API_KEY: str = ""

    JWT_SECRET_KEY: str = "dev-jwt-secret-change-in-production-32chars"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 43200  # 30 days

    CORS_ORIGINS: list[str] | str = ["*"]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v: Any) -> list[str]:
        if isinstance(v, str):
            try:
                decoded = json.loads(v)
                if isinstance(decoded, list):
                    return [str(x).strip() for x in decoded]
            except Exception:
                pass
            return [x.strip() for x in v.split(",") if x.strip()]
        elif isinstance(v, list):
            return [str(x).strip() for x in v]
        return v

    SCENE_CACHE_TTL: int = 30
    POSE_CACHE_TTL: int = 3600


@lru_cache()
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
