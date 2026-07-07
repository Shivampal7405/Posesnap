from fastapi import APIRouter, Depends, Query
from sqlalchemy import select, desc
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from typing import Any

from app.db.session import get_db
from app.db.models.community_pose import CommunityPose

router = APIRouter(prefix="/api/community", tags=["community"])


class CommunityPoseCreate(BaseModel):
    device_id: str
    scene_type: str
    vibe: str
    gender: str
    pose_primitives: dict[str, Any]
    location_name: str | None = None
    location_lat: float | None = None
    location_lng: float | None = None
    photo_url: str | None = None


def _serialize(pose: CommunityPose) -> dict:
    return {
        "id": str(pose.id),
        "submitted_by_device": pose.submitted_by_device,
        "scene_type": pose.scene_type,
        "location_name": pose.location_name,
        "location_lat": pose.location_lat,
        "location_lng": pose.location_lng,
        "vibe": pose.vibe,
        "gender": pose.gender,
        "pose_primitives": pose.pose_primitives,
        "photo_url": pose.photo_url,
        "upvotes": pose.upvotes,
        "created_at": str(pose.created_at),
    }


@router.get("/poses")
async def get_community_poses(
    scene_type: str | None = Query(None),
    location: str | None = Query(None),
    limit: int = Query(20, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get top approved community poses for a scene/location."""
    query = (
        select(CommunityPose)
        .where(CommunityPose.is_approved.is_(True))
        .order_by(desc(CommunityPose.upvotes))
        .limit(limit)
    )
    if scene_type:
        query = query.where(CommunityPose.scene_type == scene_type)
    if location:
        query = query.where(CommunityPose.location_name.ilike(f"%{location}%"))

    result = await db.execute(query)
    poses = result.scalars().all()
    return {"poses": [_serialize(p) for p in poses], "total": len(poses)}


@router.post("/poses")
async def submit_community_pose(
    payload: CommunityPoseCreate,
    db: AsyncSession = Depends(get_db),
):
    """Submit a user-created pose to the community (pending moderation)."""
    pose = CommunityPose(
        submitted_by_device=payload.device_id,
        scene_type=payload.scene_type,
        location_name=payload.location_name,
        location_lat=payload.location_lat,
        location_lng=payload.location_lng,
        vibe=payload.vibe,
        gender=payload.gender,
        pose_primitives=payload.pose_primitives,
        photo_url=payload.photo_url,
    )
    db.add(pose)
    await db.commit()
    await db.refresh(pose)
    return {"id": str(pose.id), "status": "pending_review"}
