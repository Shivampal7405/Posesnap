from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import health, scene, poses, users, sessions, community, outfit
from app.core.redis import close_redis
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("PoseSnap API starting...")
    yield
    await close_redis()
    logger.info("PoseSnap API shutting down...")


app = FastAPI(
    title="PoseSnap API",
    version="1.0.0",
    docs_url="/docs" if settings.APP_DEBUG else None,
    redoc_url=None,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(scene.router)
app.include_router(poses.router)
app.include_router(users.router)
app.include_router(sessions.router)
app.include_router(community.router)
app.include_router(outfit.router)
