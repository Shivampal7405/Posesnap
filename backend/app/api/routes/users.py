from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.db.session import get_db
from app.db.models.user import User
from app.schemas.user import UserProfileCreate, UserProfileResponse

router = APIRouter(prefix="/api/users", tags=["users"])


@router.post("/profile", response_model=UserProfileResponse)
async def create_or_update_profile(
    profile: UserProfileCreate,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.device_id == profile.device_id))
    user = result.scalar_one_or_none()

    if user:
        user.vibe = profile.vibe
    else:
        user = User(
            device_id=profile.device_id,
            vibe=profile.vibe,
        )
        db.add(user)

    await db.commit()
    await db.refresh(user)
    return user


@router.get("/profile/{device_id}", response_model=UserProfileResponse)
async def get_profile(
    device_id: str,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).where(User.device_id == device_id))
    user = result.scalar_one_or_none()
    if not user:
        return UserProfileResponse(device_id=device_id, vibe=None)
    return user
