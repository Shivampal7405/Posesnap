from app.data.poses.types import Pose, PosePrimitives

SUNSET_POSES: list[Pose] = [
    Pose(
        id="sun_silhouette_n",
        name="Golden Silhouette",
        gender="neutral",
        vibe=["cinematic", "adventure", "candid"],
        scene=["sunset"],
        difficulty="easy",
        description="Stand centered with sun behind you, arms slightly out, face the sun",
        framing_hint="Shoot INTO sun · Full body · 0.5x wide",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="sun_hair_wind_f",
        name="Golden Wind",
        gender="female",
        vibe=["cinematic", "luxury", "candid"],
        scene=["sunset"],
        difficulty="easy",
        description="One hand in hair, slight body twist toward light, dreamy gaze",
        framing_hint="Golden light on face · 1x · Upper body",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="sun_arms_cross_m",
        name="Dusk Power",
        gender="male",
        vibe=["cinematic", "editorial"],
        scene=["sunset"],
        difficulty="easy",
        description="Arms crossed, stand tall facing horizon, jaw set, golden light",
        framing_hint="Slightly below eye level · 1x · Sun behind",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
]
