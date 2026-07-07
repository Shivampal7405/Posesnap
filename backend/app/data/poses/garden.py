from app.data.poses.types import Pose, PosePrimitives

GARDEN_POSES: list[Pose] = [
    Pose(
        id="garden_walk_f",
        name="Garden Stroll",
        gender="female",
        vibe=["luxury", "candid", "editorial"],
        scene=["garden"],
        difficulty="easy",
        description="Strolling through garden, light dress movement, soft smile",
        framing_hint="Side angle · Natural light · Full body",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="garden_sit_bench_n",
        name="Bench Moment",
        gender="neutral",
        vibe=["candid", "cinematic", "luxury"],
        scene=["garden"],
        difficulty="easy",
        description="Seated on bench, legs crossed, relaxed arms, looking into distance",
        framing_hint="Slight angle · Full body · Include greenery",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="garden_flowers_f",
        name="Bloom Lean",
        gender="female",
        vibe=["luxury", "editorial", "candid"],
        scene=["garden"],
        difficulty="easy",
        description="Lean toward flowers, smelling or touching, natural expression",
        framing_hint="Low to mid angle · Close · Bokeh background",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
]
