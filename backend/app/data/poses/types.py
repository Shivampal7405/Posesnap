from dataclasses import dataclass, field


@dataclass
class PosePrimitives:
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


@dataclass
class Pose:
    id: str
    name: str
    gender: str                 # "male" | "female" | "neutral" | "all"
    vibe: list[str]
    scene: list[str]
    primitives: PosePrimitives
    framing_hint: str
    description: str
    difficulty: str = "easy"   # "easy" | "medium" | "advanced"
