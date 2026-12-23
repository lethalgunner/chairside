"""PNG screenshots -> the WebP files in public/help/img (1400 px wide at most). Needs Pillow."""
import pathlib
from PIL import Image

out = pathlib.Path("public/help/img")
out.mkdir(parents=True, exist_ok=True)
for p in sorted(pathlib.Path("test-results/help-shots").glob("*.png")):
    im = Image.open(p).convert("RGB")
    if im.width > 1400:
        im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    im.save(out / f"{p.stem}.webp", quality=82, method=6)
    print(p.stem, im.size, (out / f"{p.stem}.webp").stat().st_size // 1024, "KB")
