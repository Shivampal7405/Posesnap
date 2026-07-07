from pydantic import BaseModel, ConfigDict
from typing import Optional


class UserProfileCreate(BaseModel):
    device_id: str
    vibe: str


class UserProfileUpdate(BaseModel):
    vibe: Optional[str] = None


class UserProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    device_id: str
    vibe: Optional[str]
