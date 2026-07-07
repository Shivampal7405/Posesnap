from fastapi import APIRouter, HTTPException
from app.schemas.scene import SceneAnalysisRequest, SceneAnalysisResponse
from app.services.gemini import analyze_scene
from app.services.scene_cache import get_cached_scene, cache_scene
from app.services.pose_selector import process_dynamic_poses
import logging

router = APIRouter(prefix="/api/scene", tags=["scene"])
logger = logging.getLogger(__name__)


@router.post("/analyze", response_model=SceneAnalysisResponse)
async def analyze_scene_endpoint(request: SceneAnalysisRequest):
    # 1. Check Redis cache
    cached = await get_cached_scene(
        device_id=request.device_id,
        vibe=request.vibe,
    )
    if cached:
        detected_gender = cached.get("detected_gender", "neutral")
        top_poses = process_dynamic_poses(cached.get("top_poses", []))
        return SceneAnalysisResponse(
            scene_type=cached["scene_type"],
            detected_gender=detected_gender,
            gender_confidence=cached.get("gender_confidence", 0.0),
            camera_depth=cached.get("camera_depth"),
            symmetry=cached.get("symmetry"),
            dominant_lines=cached.get("dominant_lines"),
            crowd_density=cached.get("crowd_density"),
            background_focus=cached.get("background_focus"),
            foreground_objects=cached.get("foreground_objects", []),
            best_composition=cached.get("best_composition"),
            camera_recommendation=cached.get("camera_recommendation"),
            energy=cached.get("energy"),
            mood=cached["mood"],
            lighting=cached["lighting"],
            framing_advice=cached["framing_advice"],
            lens_advice=cached["lens_advice"],
            top_poses=top_poses,
            confidence=cached["confidence"],
            cached=True,
        )

    # 2. Call Gemini — gender detected from the frame
    try:
        analysis = await analyze_scene(
            frame_base64=request.frame_base64,
            vibe=request.vibe,
            gender=request.gender,
            camera_facing=request.camera_facing,
        )
    except Exception as e:
        logger.error(f"Scene analysis failed: {e}")
        raise HTTPException(status_code=503, detail="Scene analysis temporarily unavailable")

    detected_gender = analysis.get("detected_gender", "neutral")

    # 3. Parse dynamic poses from Gemini
    top_poses = process_dynamic_poses(analysis.get("top_poses", []))

    # 4. Cache
    await cache_scene(
        device_id=request.device_id,
        vibe=request.vibe,
        analysis=analysis,
    )

    return SceneAnalysisResponse(
        scene_type=analysis["scene_type"],
        detected_gender=detected_gender,
        gender_confidence=analysis.get("gender_confidence", 0.0),
        camera_depth=analysis.get("camera_depth"),
        symmetry=analysis.get("symmetry"),
        dominant_lines=analysis.get("dominant_lines"),
        crowd_density=analysis.get("crowd_density"),
        background_focus=analysis.get("background_focus"),
        foreground_objects=analysis.get("foreground_objects", []),
        best_composition=analysis.get("best_composition"),
        camera_recommendation=analysis.get("camera_recommendation"),
        energy=analysis.get("energy"),
        mood=analysis["mood"],
        lighting=analysis["lighting"],
        framing_advice=analysis["framing_advice"],
        lens_advice=analysis["lens_advice"],
        top_poses=top_poses,
        confidence=analysis["confidence"],
        cached=False,
    )
