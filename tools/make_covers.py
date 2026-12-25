"""Draw cover images: the series artwork (media/art) with the piece's title on a label.

Usage: python3 tools/make_covers.py         covers for items that have no image yet
       python3 tools/make_covers.py slug    redraw the cover for one or more items
Needs Pillow and fontconfig (fc-match).
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SERIES_LABELS = {"loveth": "Health", "est-audit": "Business & tax", None: "Essay"}
WORK_LABELS = {"mindshift": "Journaling", "logistics": "Brand voice"}


def font(name, size):
    path = subprocess.check_output(["fc-match", "-f", "%{file}", name]).decode()
    return ImageFont.truetype(path, size)


def draw_cover(art_key, title, label, target):
    art = ROOT / "media" / "art" / f"{art_key}.jpg"
    if not art.exists():
        art = ROOT / "media" / "art" / "essays.jpg"
    image = Image.open(art).convert("RGB")
    draw = ImageDraw.Draw(image)
    title_font = font("serif:italic", 44)
    lines = [""]
    for word in title.split(" — ")[0].split():
        candidate = f"{lines[-1]} {word}".strip()
        if draw.textlength(candidate, font=title_font) <= 450 or not lines[-1]:
            lines[-1] = candidate
        else:
            lines.append(word)
    height = 100 + len(lines) * 56
    top = 720 - height // 2
    draw.rectangle([358, top + 10, 858, top + height + 10], fill=(30, 22, 20))
    draw.rectangle([348, top, 848, top + height], fill=(248, 241, 227))
    draw.text((598, top + 36), label.upper(), font=font("sans:bold", 19), fill=(150, 60, 40), anchor="mm")
    for number, line in enumerate(lines):
        draw.text((598, top + 85 + number * 56), line, font=title_font, fill=(24, 20, 18), anchor="mm")
    image.save(target, quality=86)


def describe(kind, item):
    """Return (artwork key, label, file name) for a content item."""
    slug, series = item["slug"], item.get("series")
    if kind == "work":
        return slug, WORK_LABELS.get(slug, "Series"), f"work-{slug}"
    if kind == "letters":
        return series, item.get("label") or "Series", slug
    return series or "essays", SERIES_LABELS.get(series, "Series"), slug


def main(wanted):
    for kind in ("work", "posts", "letters"):
        path = ROOT / "content" / f"{kind}.json"
        items = json.loads(path.read_text(encoding="utf-8"))
        changed = False
        for item in items:
            if item["slug"] not in wanted and item.get("image"):
                continue
            art_key, label, name = describe(kind, item)
            item["image"] = f"media/covers/{name}.jpg"
            draw_cover(art_key, item["title"], label, ROOT / item["image"])
            changed = True
            print("drew", item["image"])
        if changed:
            path.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
