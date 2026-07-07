from app.data.poses.types import Pose, PosePrimitives

CAFE_POSES: list[Pose] = [
    Pose(
        id="cafe_table_f",
        name="Café Study",
        gender="female",
        vibe=["luxury", "editorial", "candid"],
        scene=["cafe"],
        difficulty="easy",
        description="Sitting at table, one hand holding coffee, looking to the side naturally",
        framing_hint="Across table · Eye level · Include coffee/table",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="cafe_window_n",
        name="Window Light",
        gender="neutral",
        vibe=["cinematic", "luxury", "editorial"],
        scene=["cafe"],
        difficulty="easy",
        description="Profile toward window light, lost in thought, soft expression",
        framing_hint="Side profile · Window behind · 1x portrait",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="cafe_lean_m",
        name="Counter Lean",
        gender="male",
        vibe=["candid", "editorial"],
        scene=["cafe"],
        difficulty="easy",
        description="Lean on counter, one arm propped, relaxed gaze outward",
        framing_hint="Slight angle · Eye level · Include café environment",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
]
