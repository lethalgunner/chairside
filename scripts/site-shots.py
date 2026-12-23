"""PNG screenshots from site-shots.mjs → WebP in public/site. Usage: python3 scripts/site-shots.py <png dir>"""
import sys
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path('public/site')
out.mkdir(parents=True, exist_ok=True)
for f in sorted(src.glob('*.png')):
    im = Image.open(f).convert('RGB')
    if f.stem == 'og':
        im.quantize(200).save(out / 'og.png')
        continue
    im.save(out / f'{f.stem}.webp', quality=82, method=6)
    print(f.stem, im.size, (out / f'{f.stem}.webp').stat().st_size // 1024, 'KB')
