import pytest


@pytest.mark.asyncio
async def test_get_all_poses(client):
    response = await client.get("/api/poses/")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] > 0
    assert len(data["poses"]) > 0


@pytest.mark.asyncio
async def test_get_poses_filtered_by_scene(client):
    response = await client.get("/api/poses/?scene=mountain")
    assert response.status_code == 200
    data = response.json()
    for pose in data["poses"]:
        assert "mountain" in pose["scene"]


@pytest.mark.asyncio
async def test_get_poses_filtered_by_vibe(client):
    response = await client.get("/api/poses/?vibe=cinematic")
    assert response.status_code == 200
    data = response.json()
    for pose in data["poses"]:
        assert "cinematic" in pose["vibe"]
