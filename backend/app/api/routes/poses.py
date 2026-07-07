from fastapi import APIRouter, Query
from app.data.poses import ALL_POSES
from app.schemas.pose import PoseLibraryResponse, PoseResponse

router = APIRouter(prefix="/api/poses", tags=["poses"])


@router.get("/", response_model=PoseLibraryResponse)
async def get_poses(
    scene: str | None = Query(None),
    gender: str | None = Query(None),
    vibe: str | None = Query(None),
):
    poses = ALL_POSES

    if scene:
        poses = [p for p in poses if scene in p.scene]
    if gender:
        poses = [p for p in poses if p.gender in (gender, "neutral", "all")]
    if vibe:
        poses = [p for p in poses if vibe in p.vibe]

    return PoseLibraryResponse(
        poses=[PoseResponse.from_pose(p) for p in poses],
        total=len(poses),
    )
