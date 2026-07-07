import pytest


@pytest.mark.asyncio
async def test_get_nonexistent_profile(client):
    """Profile for unknown device_id returns empty profile, not 404."""
    response = await client.get("/api/users/profile/unknown-device-xyz")
    assert response.status_code == 200
    data = response.json()
    assert data["device_id"] == "unknown-device-xyz"
    assert data["vibe"] is None
