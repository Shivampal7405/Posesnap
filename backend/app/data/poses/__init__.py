from app.data.poses.mountain import MOUNTAIN_POSES
from app.data.poses.beach import BEACH_POSES
from app.data.poses.monument import MONUMENT_POSES
from app.data.poses.city import CITY_POSES
from app.data.poses.sunset import SUNSET_POSES
from app.data.poses.cafe import CAFE_POSES
from app.data.poses.garden import GARDEN_POSES
from app.data.poses.market import MARKET_POSES
from app.data.poses.default import DEFAULT_POSES
from app.data.poses.types import Pose

ALL_POSES: list[Pose] = (
    MOUNTAIN_POSES
    + BEACH_POSES
    + MONUMENT_POSES
    + CITY_POSES
    + SUNSET_POSES
    + CAFE_POSES
    + GARDEN_POSES
    + MARKET_POSES
    + DEFAULT_POSES
)


def get_pose_ids_for_filter(
    scene: str | None,
    gender: str,
    vibe: str,
) -> list[str]:
    filtered = ALL_POSES
    if scene:
        filtered = [p for p in filtered if scene in p.scene]
    filtered = [
        p for p in filtered
        if p.gender in (gender, "neutral", "all")
        and any(v == vibe for v in p.vibe)
    ]
    if not filtered:
        filtered = ALL_POSES
    return [p.id for p in filtered]
