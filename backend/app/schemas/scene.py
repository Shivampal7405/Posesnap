from pydantic import BaseModel, Field
from typing import Literal

SceneType = Literal[
    "mountain", "beach", "monument", "city",
    "sunset", "cafe", "garden", "market", "indoor", "street", "nature", "unknown"
]

LightingType = Literal["bright", "golden", "overcast", "dark", "indoor"]

DetectedGender = Literal["male", "female", "neutral"]


class SceneAnalysisRequest(BaseModel):
    frame_base64: str = Field(..., description="JPEG frame as base64 string")
    vibe: str = Field(..., description="User's selected vibe")
    gender: str = Field(..., description="User's baseline gender")
    camera_facing: Literal["back", "front"] = Field(default="back", description="Which camera is currently active")
    device_id: str = Field(..., description="Anonymous device identifier")
    location_lat: float | None = None
    location_lng: float | None = None


class PosePrimitives(BaseModel):
    shoulderWidth: float
    torsoAngle: float
    hipOffset: float
    leftArmAngle: float
    rightArmAngle: float
    leftElbowBend: float
    rightElbowBend: float
    stanceWidth: float
    leftKneeBend: float
    rightKneeBend: float
    weightShift: float
    headTilt: float
    chinAngle: float
    movementEnergy: float

class PoseSuggestion(BaseModel):
    pose_id: str
    pose_name: str
    difficulty: str
    framing_hint: str
    description: str
    body_orientation: str | None = None
    arm_style: str | None = None
    movement: str | None = None
    pose_energy: str | None = None
    primitives: PosePrimitives | None = None


class SceneAnalysisResponse(BaseModel):
    scene_type: SceneType
    detected_gender: DetectedGender = "neutral"
    gender_confidence: float = 0.0
    camera_depth: str | None = None
    symmetry: bool | None = None
    dominant_lines: str | None = None
    crowd_density: str | None = None
    background_focus: str | None = None
    foreground_objects: list[str] = Field(default_factory=list)
    best_composition: str | None = None
    camera_recommendation: str | None = None
    energy: str | None = None
    mood: str
    lighting: LightingType
    framing_advice: str
    lens_advice: str
    top_poses: list[PoseSuggestion]
    confidence: float
    cached: bool = False
