from pydantic import BaseModel, ConfigDict
from typing import Optional


class PhotoSessionCreate(BaseModel):
    device_id: str
    scene_type: str
    vibe: str
    detected_gender: Optional[str] = None
    gender_confidence: Optional[float] = None
    pose_id: str
    match_score: Optional[float] = None
    location_lat: Optional[float] = None
    location_lng: Optional[float] = None
    gemini_confidence: Optional[float] = None


class PhotoSessionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    scene_type: str
    pose_id: str
    created_at: str
