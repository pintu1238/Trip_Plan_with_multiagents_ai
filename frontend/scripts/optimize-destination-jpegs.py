"""Center-crop to 3:4 portrait (~4K tall) and save high-quality JPEG for destination cards."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

try:
    from PIL import Image, ImageOps
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow", "-q"])
    from PIL import Image, ImageOps

OUT = Path(__file__).resolve().parents[1] / "public" / "destinations"
TARGET_W = 2880
TARGET_H = 3840
JPEG_QUALITY = 95


def center_crop_portrait(im: Image.Image) -> Image.Image:
    w, h = im.size
    target_ratio = TARGET_W / TARGET_H
    src_ratio = w / h
    if src_ratio > target_ratio:
        new_w = int(h * target_ratio)
        left = (w - new_w) // 2
        im = im.crop((left, 0, left + new_w, h))
    else:
        new_h = int(w / target_ratio)
        top = (h - new_h) // 2
        im = im.crop((0, top, w, top + new_h))
    return im.resize((TARGET_W, TARGET_H), Image.Resampling.LANCZOS)


def process(path: Path) -> None:
    with Image.open(path) as im:
        im = ImageOps.exif_transpose(im)
        im = im.convert("RGB")
        im = center_crop_portrait(im)
        im = ImageOps.autocontrast(im, cutoff=1)
        im.save(
            path,
            "JPEG",
            quality=JPEG_QUALITY,
            optimize=True,
            subsampling=0,
            progressive=True,
        )


def main() -> None:
    files = sorted(OUT.glob("*.jpg"))
    for i, f in enumerate(files, 1):
        process(f)
        print(f"[{i}/{len(files)}] {f.name} -> {TARGET_W}x{TARGET_H}", flush=True)


if __name__ == "__main__":
    main()