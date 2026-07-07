import json
import logging
from app.core.redis import get_redis
from app.core.config import settings

logger = logging.getLogger(__name__)


def _make_cache_key(device_id: str, vibe: str) -> str:
    return f"scene:{device_id}:{vibe}"


async def get_cached_scene(device_id: str, vibe: str) -> dict | None:
    try:
        redis = await get_redis()
        key = _make_cache_key(device_id, vibe)
        cached = await redis.get(key)
        if cached:
            logger.debug(f"Scene cache HIT for {device_id[:8]}")
            result = json.loads(cached)
            result["cached"] = True
            return result
    except Exception as e:
        logger.warning(f"Redis get error: {e}")
    return None


async def cache_scene(device_id: str, vibe: str, analysis: dict) -> None:
    try:
        redis = await get_redis()
        key = _make_cache_key(device_id, vibe)
        await redis.setex(key, settings.SCENE_CACHE_TTL, json.dumps(analysis))
        logger.debug(f"Scene cached for {device_id[:8]}")
    except Exception as e:
        logger.warning(f"Redis set error: {e}")
