from app.data.poses.types import Pose, PosePrimitives

MONUMENT_POSES: list[Pose] = [
    Pose(
        id="mon_hand_touch_f",
        name="Touch the Sky",
        gender="female",
        vibe=["editorial", "luxury", "cinematic"],
        scene=["monument"],
        difficulty="easy",
        description="One arm extended toward monument, head slightly tilted looking up",
        framing_hint="Low angle · 0.5x · Shoot up toward monument",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="mon_lean_wall_m",
        name="Architectural Lean",
        gender="male",
        vibe=["editorial", "cinematic", "luxury"],
        scene=["monument"],
        difficulty="easy",
        description="Lean against monument wall, one hand in pocket, slight smize",
        framing_hint="Eye level · 1x · Slight angle, not straight on",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="mon_frame_n",
        name="Frame It",
        gender="neutral",
        vibe=["candid", "editorial", "adventure"],
        scene=["monument"],
        difficulty="easy",
        description="Stand centered in front, arms slightly wide, monument as backdrop",
        framing_hint="Step back far · 0.5x · Keep monument in frame",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
]
