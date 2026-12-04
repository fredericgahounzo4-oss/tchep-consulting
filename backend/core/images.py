"""Optimisation des photos téléversées : orientation, taille, poids (économise le stockage et les données mobiles)."""
from io import BytesIO

from django.core.files.base import ContentFile
from django.utils.text import slugify

MAX_PIXELS = 50_000_000  # refuse les images « bombes » (taille décompressée énorme)


def optimize_image(upload, name_hint: str = "photo", max_side: int = 1600, quality: int = 82) -> ContentFile:
    """Renvoie un JPEG progressif d'au plus `max_side` pixels, correctement orienté, sur fond blanc si transparent."""
    from PIL import Image, ImageOps

    img = Image.open(upload)
    if img.width * img.height > MAX_PIXELS:
        raise ValueError("Image trop grande.")
    img = ImageOps.exif_transpose(img)
    if img.mode in ("RGBA", "LA", "P"):
        rgba = img.convert("RGBA")
        background = Image.new("RGB", rgba.size, "white")
        background.paste(rgba, mask=rgba.split()[-1])
        img = background
    elif img.mode != "RGB":
        img = img.convert("RGB")
    img.thumbnail((max_side, max_side), Image.LANCZOS)
    buffer = BytesIO()
    img.save(buffer, "JPEG", quality=quality, optimize=True, progressive=True)
    return ContentFile(buffer.getvalue(), name=f"{slugify(name_hint)[:60] or 'photo'}.jpg")
