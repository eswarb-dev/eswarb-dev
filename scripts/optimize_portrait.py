"""Non-generative resize and metadata stripping; preserve original RGB colors."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / "me.jpeg"
if not source.exists():
    raise SystemExit(f"Missing original portrait: {source}")
photo = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
photo.thumbnail((900, 1280), Image.Resampling.LANCZOS)
# Create a fresh image so no EXIF, GPS, ICC, or XMP is carried into the export.
clean = Image.new("RGB", photo.size)
clean.paste(photo)
target = ROOT / "assets/profile/portrait.webp"
target.parent.mkdir(parents=True, exist_ok=True)
clean.save(target, "WEBP", quality=92, method=6)
print(f"{target.relative_to(ROOT)}: {clean.width}x{clean.height}, {target.stat().st_size:,} bytes")
