from sqlalchemy import Column, String, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.db.base import Base


class PoseAnalytics(Base):
    __tablename__ = "pose_analytics"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    pose_id = Column(String, nullable=False, index=True)
    scene_type = Column(String, nullable=False)
    vibe = Column(String, nullable=False)
    gender = Column(String, nullable=False)
    usage_count = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
