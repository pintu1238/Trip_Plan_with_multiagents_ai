"""Generate unique cover JPGs for every destination slug (fast gradient + label)."""
from __future__ import annotations

import hashlib
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEEDS = ROOT / "lib" / "destinations-seeds.ts"
OUT = ROOT / "public" / "destinations"
W, H = 1200, 800


def ensure_pillow() -> None:
    try:
        from PIL import Image  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow", "-q"])


def slugs_from_seeds() -> list[str]:
    text = SEEDS.read_text(encoding="utf-8")
    return re.findall(r'slug:\s*"([a-z0-9-]+)"', text)


def parse_meta() -> dict[str, tuple[str, str, str]]:
    text = SEEDS.read_text(encoding="utf-8")
    meta: dict[str, tuple[str, str, str]] = {}
    for m in re.finditer(
        r'slug:\s*"([^"]+)"[^}]*name:\s*"([^"]+)"[^}]*region:\s*"([^"]+)"[^}]*emoji:\s*"([^"]+)"',
        text,
    ):
        slug, name, region, emoji = m.groups()
        meta[slug] = (name, region, emoji)
    return meta


def hsl_to_rgb(h: float, s: float, l: float) -> tuple[int, int, int]:
    c = (1 - abs(2 * l - 1)) * s
    x = c * (1 - abs((h / 60) % 2 - 1))
    m = l - c / 2
    if h < 60:
        r, g, b = c, x, 0
    elif h < 120:
        r, g, b = x, c, 0
    elif h < 180:
        r, g, b = 0, c, x
    elif h < 240:
        r, g, b = 0, x, c
    elif h < 300:
        r, g, b = x, 0, c
    else:
        r, g, b = c, 0, x
    return (
        int((r + m) * 255),
        int((g + m) * 255),
        int((b + m) * 255),
    )


def colors_for_slug(slug: str) -> tuple[tuple[int, int, int], tuple[int, int, int]]:
    digest = hashlib.sha256(slug.encode()).digest()
    h1 = (digest[0] + digest[1] * 256) % 360
    h2 = (h1 + 38 + digest[2]) % 360
    return hsl_to_rgb(float(h1), 0.58, 0.45), hsl_to_rgb(float(h2), 0.62, 0.22)


def render_one(slug: str, title: str, region: str, emoji: str) -> None:
    from PIL import Image, ImageDraw, ImageFont

    c1, c2 = colors_for_slug(slug)
    grad = Image.new("RGB", (1, 2))
    grad.putpixel((0, 0), c1)
    grad.putpixel((0, 1), c2)
    img = grad.resize((W, H), Image.Resampling.BILINEAR)

    # soft radial tint
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    digest = hashlib.sha256(slug.encode()).digest()
    cx = int(W * (0.3 + digest[3] / 512))
    cy = int(H * (0.25 + digest[4] / 512))
    od.ellipse([cx - 520, cy - 520, cx + 520, cy + 520], fill=(255, 255, 255, 35))
    img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")

    draw = ImageDraw.Draw(img)
    draw.rectangle([0, H - 260, W, H], fill=(0, 0, 0))
    try:
        font_lg = ImageFont.truetype("arialbd.ttf", 52)
        font_sm = ImageFont.truetype("arial.ttf", 26)
        font_em = ImageFont.truetype("seguiemj.ttf", 52)
    except OSError:
        try:
            font_lg = ImageFont.truetype("arial.ttf", 52)
            font_sm = ImageFont.truetype("arial.ttf", 26)
            font_em = font_lg
        except OSError:
            font_lg = font_sm = font_em = ImageFont.load_default()

    draw.text((44, H - 220), emoji, fill=(255, 255, 255), font=font_em)
    draw.text((44, H - 158), title[:40], fill=(255, 255, 255), font=font_lg)
    draw.text((44, H - 90), region[:48], fill=(210, 210, 210), font=font_sm)

    out = OUT / f"{slug}.jpg"
    img.save(out, "JPEG", quality=86, optimize=True)


def main() -> None:
    ensure_pillow()
    OUT.mkdir(parents=True, exist_ok=True)
    slugs = slugs_from_seeds()
    meta = parse_meta()
    for i, slug in enumerate(slugs, 1):
        name, region, emoji = meta.get(slug, (slug.replace("-", " ").title(), "", "✈️"))
        render_one(slug, name, region, emoji)
        print(f"[{i}/{len(slugs)}] {slug}", flush=True)
    print(f"Done — {len(slugs)} images in {OUT}", flush=True)


if __name__ == "__main__":
    main()