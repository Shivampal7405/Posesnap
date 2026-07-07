from app.schemas.scene import PoseSuggestion, PosePrimitives
import logging

logger = logging.getLogger(__name__)

def process_dynamic_poses(
    gemini_top_poses: list[dict],
) -> list[PoseSuggestion]:
    """Parse dynamically generated poses from Gemini into PoseSuggestion objects"""
    suggestions = []
    
    for p_dict in gemini_top_poses:
        try:
            primitives_data = p_dict.get("primitives", {})
            primitives = None
            if primitives_data:
                primitives = PosePrimitives(
                    shoulderWidth=primitives_data.get("shoulderWidth", 0.25),
                    torsoAngle=primitives_data.get("torsoAngle", 0.0),
                    hipOffset=primitives_data.get("hipOffset", 0.0),
                    leftArmAngle=primitives_data.get("leftArmAngle", 90),
                    rightArmAngle=primitives_data.get("rightArmAngle", 90),
                    leftElbowBend=primitives_data.get("leftElbowBend", 0.0),
                    rightElbowBend=primitives_data.get("rightElbowBend", 0.0),
                    stanceWidth=primitives_data.get("stanceWidth", 0.2),
                    leftKneeBend=primitives_data.get("leftKneeBend", 0.0),
                    rightKneeBend=primitives_data.get("rightKneeBend", 0.0),
                    weightShift=primitives_data.get("weightShift", 0.0),
                    headTilt=primitives_data.get("headTilt", 0.0),
                    chinAngle=primitives_data.get("chinAngle", 0.0),
                    movementEnergy=primitives_data.get("movementEnergy", 0.0),
                )

            suggestion = PoseSuggestion(
                pose_id=p_dict.get("pose_id", "gen_01"),
                pose_name=p_dict.get("pose_name", "Dynamic Pose"),
                difficulty=p_dict.get("difficulty", "easy"),
                framing_hint=p_dict.get("framing_hint", "Full body"),
                description=p_dict.get("description", "Dynamic generated pose"),
                body_orientation=p_dict.get("body_orientation"),
                arm_style=p_dict.get("arm_style"),
                movement=p_dict.get("movement"),
                pose_energy=p_dict.get("pose_energy"),
                primitives=primitives
            )
            suggestions.append(suggestion)
        except Exception as e:
            logger.error(f"Error parsing dynamic pose: {e}")
            
    if not suggestions:
        from app.services.gemini import _fallback_response
        fallback = _fallback_response()["top_poses"]
        # Only recurse once
        if gemini_top_poses != fallback:
            return process_dynamic_poses(fallback)
        
    return suggestions
