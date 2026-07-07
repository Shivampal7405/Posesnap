from PIL import Image, ImageDraw, ImageFont
import io
import base64
import logging

logger = logging.getLogger(__name__)

CARD_WIDTH = 1080
CARD_HEIGHT = 1080
GOLD = (242, 201, 76)
BG_DARK = (8, 8, 16)


def generate_before_after_card(
    photo_base64: str,
    scene_type: str,
    pose_name: str,
) -> str:
    """
    Combine ghost overlay placeholder (left) + captured photo (right).
    Returns base64 JPEG.
    """
    try:
        photo_data = base64.b64decode(photo_base64)
        photo = Image.open(io.BytesIO(photo_data)).convert("RGB")

        card = Image.new("RGB", (CARD_WIDTH, CARD_HEIGHT), BG_DARK)

        # Left half — dark with scene tag
        draw = ImageDraw.Draw(card)
        draw.rectangle([(0, 0), (CARD_WIDTH // 2 - 2, CARD_HEIGHT)], fill=BG_DARK)

        # Label on left side
        draw.text((50, CARD_HEIGHT // 2), "POSE\nGUIDE", fill=GOLD)

        # Right half — captured photo
        half_w = CARD_WIDTH // 2
        photo_resized = photo.resize((half_w, CARD_HEIGHT), Image.LANCZOS)
        card.paste(photo_resized, (half_w + 1, 0))

        # Gold divider line
        draw.line([(half_w, 0), (half_w, CARD_HEIGHT)], fill=GOLD, width=2)

        # Watermark bottom center
        draw.text(
            (CARD_WIDTH // 2, CARD_HEIGHT - 30),
            "PoseSnap",
            fill=(255, 255, 255, 128),
            anchor="mm",
        )

        # Scene tag bottom left
        draw.text((20, CARD_HEIGHT - 30), scene_type.upper(), fill=GOLD)

        output = io.BytesIO()
        card.save(output, format="JPEG", quality=92)
        return base64.b64encode(output.getvalue()).decode()

    except Exception as e:
        logger.error(f"Before/after card generation failed: {e}")
        return photo_base64
