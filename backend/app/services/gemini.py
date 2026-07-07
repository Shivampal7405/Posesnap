from google import genai
from google.genai import types
import base64
import json
import logging
from app.core.config import settings
logger = logging.getLogger(__name__)

client = genai.Client(api_key=settings.GEMINI_API_KEY)

SCENE_TYPES = [
    "mountain", "beach", "monument", "city",
    "sunset", "cafe", "garden", "market",
    "indoor", "street", "nature", "unknown"
]


async def analyze_scene(
    frame_base64: str,
    vibe: str,
    gender: str,
    camera_facing: str = "back",
) -> dict:
    prompt = f"""
You are an advanced AI photographer for the app PoseSnap.
Analyze the camera frame and return ONLY a valid JSON object. No markdown.

User's aesthetic vibe: {vibe}
Target Subject Gender: {gender}
Camera Facing: {camera_facing}

Analyze the scene for lighting, depth, composition, and mood.
Then act as a Pose Strategy Engine: synthesize 3 novel, dynamic poses tailored exactly to this scene's composition and the user's vibe.

CRITICAL FRAMING INSTRUCTIONS:
First, detect the person's current framing (e.g., face only, half body, full body) or if the scene is empty.
The suggested poses MUST match this framing perfectly!
For each pose, generate `primitives` to describe exactly how the pose should be structured. 
These primitives will be used to automatically map a dynamic outline perfectly onto the user's body.
CRITICAL: Poses MUST be completely natural, anatomically correct, and physically possible for a human to perform. Ensure proper joint alignment.

The `framing_hint` or `description` should dynamically guide the user based on the framing, for example: "Perfect half-body shot! Put that hand up and smile." or "Great full body composition."

Return this exact JSON structure:
{{
  "scene_type": "one of: {', '.join(SCENE_TYPES)}",
  "detected_gender": "one of: male, female, neutral",
  "gender_confidence": 0.0,
  "camera_depth": "e.g., wide_open, shallow, infinite",
  "symmetry": false,
  "dominant_lines": "e.g., horizontal, leading, chaotic",
  "crowd_density": "e.g., empty, low, dense",
  "background_focus": "e.g., sunset horizon",
  "foreground_objects": ["waves", "rocks"],
  "best_composition": "e.g., rule_of_thirds, centered",
  "camera_recommendation": "e.g., low angle wide shot",
  "energy": "e.g., freedom, intimate, energetic",
  "mood": "brief mood description under 6 words",
  "lighting": "one of: bright, golden, overcast, dark, indoor",
  "framing_advice": "actionable camera instruction under 10 words",
  "lens_advice": "e.g., Use 0.5x wide angle",
  "confidence": 0.9,
  "scene_intelligence": {{
    "dominant_colors": ["color1", "color2"],
    "leading_lines": "horizontal|vertical|diagonal|none",
    "symmetry_present": true,
    "foreground_depth": "shallow|medium|deep",
    "crowd_density": "empty|sparse|crowded",
    "time_of_day": "morning|afternoon|golden_hour|night",
    "weather_mood": "sunny|cloudy|dramatic|soft",
    "architecture_style": "modern|heritage|natural|minimal|none",
    "composition_opportunity": "rule_of_thirds|centered|leading_lines|frame_within_frame"
  }},
  "pose_rationale": "one sentence explaining why these poses suit this scene",
  "top_poses": [
    {{
      "pose_id": "gen_01",
      "pose_name": "Dynamic Generation 1",
      "difficulty": "easy",
      "framing_hint": "Center subject",
      "description": "Expanded arms looking up",
      "body_orientation": "45_degree",
      "arm_style": "expanded",
      "movement": "walking",
      "pose_energy": "free",
      "pose_energy": "free",
      "primitives": {{
        "shoulderWidth": 0.25,
        "torsoAngle": 5.0,
        "hipOffset": 0.0,
        "leftArmAngle": 90,
        "rightArmAngle": 90,
        "leftElbowBend": 0.5,
        "rightElbowBend": 0.5,
        "stanceWidth": 0.2,
        "leftKneeBend": 0.0,
        "rightKneeBend": 0.0,
        "weightShift": 0.0,
        "headTilt": 0.0,
        "chinAngle": 0.0,
        "movementEnergy": 0.5
      }}
    }}
  ]
}}
"""

    try:
        image_data = base64.b64decode(frame_base64)
        image_part = types.Part.from_bytes(
            data=image_data,
            mime_type="image/jpeg"
        )

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[prompt, image_part],
            config=types.GenerateContentConfig(
                max_output_tokens=4096,
                temperature=0.4,
                response_mime_type="application/json",
                # gemini-2.5-flash is a thinking model; without this it can spend the
                # whole token budget on internal reasoning and return an empty .text.
                # This endpoint is polled live, so disable thinking for fast, reliable JSON.
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        )

        raw = (response.text or "").strip()
        if not raw:
            logger.warning("Gemini returned empty text; using fallback")
            return _fallback_response()
        raw = raw.replace("```json", "").replace("```", "").strip()
        return json.loads(raw)

    except json.JSONDecodeError as e:
        logger.warning(f"Gemini JSON parse error: {e}")
        return _fallback_response()

    except Exception as e:
        logger.error(f"Gemini API error: {e}")
        return _fallback_response()


async def get_outfit_recommendation(
    location: str,
    vibe: str,
    gender: str,
) -> dict:
    """AI outfit recommendation for a destination. Text-only (no image)."""
    prompt = f"""
You are a professional stylist and travel photographer AI.

Location: {location}
User's aesthetic vibe: {vibe}
Gender: {gender}

Analyze this location and return ONLY a JSON object:
{{
  "colors": ["3 specific color names that work here"],
  "style": "2-3 word style description",
  "items": ["4-6 specific outfit items to wear"],
  "avoid": ["2-3 things to avoid wearing here"],
  "vibe_match": "one sentence on why this works for the vibe",
  "color_reasoning": "one sentence on why these colors suit this location"
}}

Consider: architecture colors, lighting, cultural context, photography aesthetics.
Return ONLY the JSON.
"""

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[prompt],
            config=types.GenerateContentConfig(
                max_output_tokens=600,
                temperature=0.4,
                response_mime_type="application/json",
                thinking_config=types.ThinkingConfig(thinking_budget=0),
            ),
        )
        raw = (response.text or "").strip().replace("```json", "").replace("```", "").strip()
        if not raw:
            raise ValueError("Gemini returned empty text")
        return json.loads(raw)
    except Exception as e:
        logger.error(f"Outfit recommendation failed: {e}")
        return {
            "colors": ["white", "beige", "navy"],
            "style": "classic travel",
            "items": ["comfortable layers", "neutral tones", "clean silhouettes"],
            "avoid": ["overly bright colors", "busy patterns"],
            "vibe_match": "Clean and versatile works everywhere.",
            "color_reasoning": "Neutral tones photograph well in any environment.",
        }


def _fallback_response() -> dict:
    return {
        "scene_type": "unknown",
        "detected_gender": "neutral",
        "gender_confidence": 0.0,
        "camera_depth": "medium",
        "symmetry": False,
        "dominant_lines": "none",
        "crowd_density": "low",
        "background_focus": "neutral",
        "foreground_objects": [],
        "best_composition": "centered",
        "camera_recommendation": "eye level",
        "energy": "still",
        "mood": "natural light",
        "lighting": "bright",
        "framing_advice": "Center yourself and step back slightly",
        "lens_advice": "Stay on 1x",
        "confidence": 0.2,
        "top_poses": [
            {
                "pose_id": "fallback_01",
                "pose_name": "Basic Standing",
                "difficulty": "easy",
                "framing_hint": "Full body",
                "description": "Stand naturally facing camera",
                "body_orientation": "forward",
                "arm_style": "relaxed",
                "movement": "still",
                "pose_energy": "calm",
                "primitives": {
                    "shoulderWidth": 0.25,
                    "torsoAngle": 0.0,
                    "hipOffset": 0.0,
                    "leftArmAngle": 70,
                    "rightArmAngle": 70,
                    "leftElbowBend": 0.1,
                    "rightElbowBend": 0.1,
                    "stanceWidth": 0.2,
                    "leftKneeBend": 0.0,
                    "rightKneeBend": 0.0,
                    "weightShift": 0.0,
                    "headTilt": 0.0,
                    "chinAngle": 0.0,
                    "movementEnergy": 0.0
                }
            }
        ]
    }
