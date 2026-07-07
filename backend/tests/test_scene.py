import pytest
import base64


def _tiny_jpeg_b64() -> str:
    """1x1 white JPEG as base64 — minimal valid image for tests."""
    jpeg_bytes = (
        b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00"
        b"\xff\xdb\x00C\x00\x08\x06\x06\x07\x06\x05\x08\x07\x07\x07\t\t"
        b"\x08\n\x0c\x14\r\x0c\x0b\x0b\x0c\x19\x12\x13\x0f\x14\x1d\x1a"
        b"\x1f\x1e\x1d\x1a\x1c\x1c $.' \",#\x1c\x1c(7),01444\x1f'9=82<.342\x1e"
        b"\xff\xc0\x00\x0b\x08\x00\x01\x00\x01\x01\x01\x11\x00"
        b"\xff\xc4\x00\x1f\x00\x00\x01\x05\x01\x01\x01\x01\x01\x01\x00"
        b"\x00\x00\x00\x00\x00\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b"
        b"\xff\xc4\x00\xb5\x10\x00\x02\x01\x03\x03\x02\x04\x03\x05\x05\x04"
        b"\x04\x00\x00\x01}\x01\x02\x03\x00\x04\x11\x05\x12!1A\x06\x13Qa"
        b"\x07\"q\x142\x81\x91\xa1\x08#B\xb1\xc1\x15R\xd1\xf0$3br"
        b"\x82\t\n\x16\x17\x18\x19\x1a%&'()*456789:CDEFGHIJSTUVWXYZcdefghijstuvwxyz"
        b"\xff\xda\x00\x08\x01\x01\x00\x00?\x00\xfb\xd4P\x00\x00\x00\x1f\xff\xd9"
    )
    return base64.b64encode(jpeg_bytes).decode()


@pytest.mark.asyncio
async def test_scene_analyze_returns_fallback_without_gemini(client):
    """Without a real Gemini key, should return fallback (not 500)."""
    payload = {
        "frame_base64": _tiny_jpeg_b64(),
        "vibe": "cinematic",
        "gender": "female",
        "device_id": "test-device-001",
    }
    response = await client.post("/api/scene/analyze", json=payload)
    # Either 200 (fallback) or 503 (Gemini unreachable) — never 500
    assert response.status_code in (200, 503)


@pytest.mark.asyncio
async def test_scene_analyze_invalid_base64(client):
    payload = {
        "frame_base64": "not-valid-base64!!!",
        "vibe": "cinematic",
        "gender": "female",
        "device_id": "test-device-002",
    }
    response = await client.post("/api/scene/analyze", json=payload)
    assert response.status_code in (200, 422, 503)
