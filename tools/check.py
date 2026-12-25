"""Sanity checks for the site. Run: python3 tools/check.py"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors = []


def load(name):
    return json.loads((ROOT / "content" / f"{name}.json").read_text(encoding="utf-8"))


work, posts, letters = load("work"), load("posts"), load("letters")
series = {item["slug"] for item in work}
for name, items in (("work", work), ("posts", posts), ("letters", letters)):
    slugs = [item["slug"] for item in items]
    errors += [f"{name}: duplicate slug {s}" for s in set(slugs) if slugs.count(s) > 1]
    for item in items:
        where = f"{name}/{item['slug']}"
        if item.get("image") and not (ROOT / item["image"].lstrip("/")).exists():
            errors.append(f"{where}: missing image {item['image']}")
        if item.get("series") and item["series"] not in series:
            errors.append(f"{where}: unknown series {item['series']}")
        # On-request pieces are under client agreements: nothing of them may be published.
        if item.get("onRequest") and (item.get("body") or item.get("source")):
            errors.append(f"{where}: on-request piece has public text or a link")

for page in ROOT.glob("*.html"):
    for url in re.findall(r'(?:src|href)="([^"]+)"', page.read_text(encoding="utf-8")):
        link = re.split(r"[?#]", url)[0]
        if ":" in url or not link:
            continue
        if not (ROOT / link).exists():
            errors.append(f"{page.name}: broken link {link}")

print("\n".join(errors) or "All checks passed.")
sys.exit(bool(errors))
