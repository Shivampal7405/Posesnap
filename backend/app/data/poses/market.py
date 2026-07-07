from app.data.poses.types import Pose, PosePrimitives

MARKET_POSES: list[Pose] = [
    Pose(
        id="market_browse_f",
        name="Market Browse",
        gender="female",
        vibe=["candid", "adventure", "editorial"],
        scene=["market"],
        difficulty="easy",
        description="Looking at stalls, one hand touching items, natural interest",
        framing_hint="Side angle · Include market stalls · 1x",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="market_crowd_n",
        name="Lost in the Market",
        gender="neutral",
        vibe=["candid", "adventure", "cinematic"],
        scene=["market"],
        difficulty="easy",
        description="Walk through crowd, looking up at signs or around, natural movement",
        framing_hint="Shoot from front · Include crowd and stalls",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
    Pose(
        id="market_vendor_m",
        name="Vendor Talk",
        gender="male",
        vibe=["candid", "adventure"],
        scene=["market"],
        difficulty="easy",
        description="Chatting with vendor, leaning slightly in, natural conversation",
        framing_hint="Side angle · Include vendor context · 1x",
        primitives=PosePrimitives(shoulderWidth=0.25, torsoAngle=0.0, hipOffset=0.0, leftArmAngle=70, rightArmAngle=70, leftElbowBend=0.1, rightElbowBend=0.1, stanceWidth=0.2, leftKneeBend=0.0, rightKneeBend=0.0, weightShift=0.0, headTilt=0.0, chinAngle=0.0, movementEnergy=0.0),
    ),
]
