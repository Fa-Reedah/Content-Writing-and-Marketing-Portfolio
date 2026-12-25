# Saka Fareedah portfolio

A static site with no build step, hosted on GitHub Pages.

## Folders
- `*.html` - the pages
- `css/`, `js/` - styles and behaviour (`js/common.js` is shared by every page)
- `content/` - all writing and settings, as JSON
- `media/art/` - one artwork per series; `media/covers/` - covers made from it
- `tools/` - `check.py` (run before publishing) and `make_covers.py`

## Add or edit writing
1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open this repository and pick a section.
3. Edit, then save. The site updates within a few minutes.

The homepage builds itself from `content/`. Contact links live only in "Contact links".
On-request pieces must have no text and no link: this repository is public.

## Preview and check
    python3 -m http.server      # then open http://localhost:8000
    python3 tools/check.py
