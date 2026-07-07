from sqlalchemy import Column, String, Float, Integer, DateTime, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.db.base import Base


class CommunityPose(Base):
    __tablename__ = "community_poses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    submitted_by_device = Column(String, nullable=False, index=True)
    scene_type = Column(String, nullable=False, index=True)
    location_name = Column(String, nullable=True)
    location_lat = Column(Float, nullable=True)
    location_lng = Column(Float, nullable=True)
    vibe = Column(String, nullable=False)
    gender = Column(String, nullable=False)
    pose_primitives = Column(JSON, nullable=False)   # PosePrimitives as JSON
    photo_url = Column(String, nullable=True)
    upvotes = Column(Integer, default=0, nullable=False)
    is_approved = Column(Boolean, default=False, nullable=False)  # moderation gate
    created_at = Column(DateTime(timezone=True), server_default=func.now())
