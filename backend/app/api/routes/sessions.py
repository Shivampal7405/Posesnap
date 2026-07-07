from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.db.models.session import PhotoSession
from app.schemas.session import PhotoSessionCreate, PhotoSessionResponse

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("/", response_model=PhotoSessionResponse)
async def log_session(
    session_data: PhotoSessionCreate,
    db: AsyncSession = Depends(get_db),
):
    session = PhotoSession(
        device_id=session_data.device_id,
        scene_type=session_data.scene_type,
        vibe=session_data.vibe,
        detected_gender=session_data.detected_gender,
        gender_confidence=session_data.gender_confidence,
        pose_id=session_data.pose_id,
        match_score=session_data.match_score,
        location_lat=session_data.location_lat,
        location_lng=session_data.location_lng,
        gemini_confidence=session_data.gemini_confidence,
    )
    db.add(session)
    await db.commit()
    await db.refresh(session)
    return PhotoSessionResponse(
        id=str(session.id),
        scene_type=session.scene_type,
        pose_id=session.pose_id,
        created_at=str(session.created_at),
    )
