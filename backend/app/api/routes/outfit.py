from fastapi import APIRouter
from pydantic import BaseModel
from app.services.gemini import get_outfit_recommendation

router = APIRouter(prefix="/api/outfit", tags=["outfit"])


class OutfitRequest(BaseModel):
    location: str
    vibe: str
    gender: str
    season: str | None = None


@router.post("/recommend")
async def recommend_outfit(request: OutfitRequest):
    """Get an AI outfit recommendation for a location."""
    return await get_outfit_recommendation(
        location=request.location,
        vibe=request.vibe,
        gender=request.gender,
    )
