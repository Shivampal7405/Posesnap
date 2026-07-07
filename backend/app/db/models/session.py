from sqlalchemy import Column, String, DateTime, Float, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.db.base import Base


class PhotoSession(Base):
    __tablename__ = "photo_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    device_id = Column(String, nullable=False, index=True)
    scene_type = Column(String, nullable=False)
    vibe = Column(String, nullable=False)
    detected_gender = Column(String, nullable=True)
    gender_confidence = Column(Float, nullable=True)
    pose_id = Column(String, nullable=False)
    match_score = Column(Float, nullable=True)
    location_lat = Column(Float, nullable=True)
    location_lng = Column(Float, nullable=True)
    gemini_confidence = Column(Float, nullable=True)
    extra_data = Column(JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
