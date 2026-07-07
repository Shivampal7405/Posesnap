from pydantic import BaseModel
from dataclasses import asdict
from app.data.poses.types import Pose


class PoseResponse(BaseModel):
    id: str
    name: str
    gender: str
    vibe: list[str]
    scene: list[str]
    framing_hint: str
    description: str
    difficulty: str

    @classmethod
    def from_pose(cls, pose: Pose) -> "PoseResponse":
        return cls(
            id=pose.id,
            name=pose.name,
            gender=pose.gender,
            vibe=pose.vibe,
            scene=pose.scene,
            framing_hint=pose.framing_hint,
            description=pose.description,
            difficulty=pose.difficulty,
        )


class PoseLibraryResponse(BaseModel):
    poses: list[PoseResponse]
    total: int
