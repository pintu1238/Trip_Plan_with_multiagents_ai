import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html_path = ROOT / "tmp-shopify.html"
out_dir = ROOT / "public" / "payments" / "shopify"

NAME_MAP = {
    "amazon": "amazon",
    "american_express": "amex",
    "apple_pay": "applepay",
    "diners_club": "diners",
    "discover": "discover",
    "google_pay": "googlepay",
    "master": "mastercard",
    "paypal": "paypal",
    "shopify_pay": "shoppay",
    "visa": "visa",
}

html = html_path.read_text(encoding="utf-8")
m = re.search(r'<ul class="gw-foot__pays[^"]*"[^>]*>(.*?)</ul>', html, re.S)
if not m:
    raise SystemExit("payment list not found")

block = m.group(1)
svgs = re.findall(r"<svg[^>]*>.*?</svg>", block, re.S)
out_dir.mkdir(parents=True, exist_ok=True)

for svg in svgs:
    id_match = re.search(r'aria-labelledby="pi-([^"]+)"', svg)
    if not id_match:
        continue
    key = id_match.group(1)
    filename = NAME_MAP.get(key, key) + ".svg"
    out_path = out_dir / filename
    out_path.write_text(svg, encoding="utf-8")
    print(f"wrote {out_path.name}")