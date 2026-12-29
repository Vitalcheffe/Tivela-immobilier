#!/usr/bin/env python3
"""Optimise la banque média : max 1920px de large, JPEG q82 — vise < 200 Ko / image."""
import sys
from pathlib import Path
from PIL import Image

DEST = Path(sys.argv[1] if len(sys.argv) > 1 else "public/media/library")
RENAME = {".jpeg": ".jpg"}

def main() -> int:
    total_before = total_after = 0
    for f in sorted(DEST.iterdir()):
        if not f.is_file():
            continue
        total_before += f.stat().st_size
        try:
            img = Image.open(f)
            img.load()
        except Exception as e:
            print(f"SKIP  {f.name}: {e}")
            continue
        if img.mode in ("RGBA", "P", "LA"):
            img = img.convert("RGB")
        elif img.mode != "RGB":
            img = img.convert("RGB")
        w, h = img.size
        if w > 1920:
            img = img.resize((1920, round(h * 1920 / w)), Image.LANCZOS)
        out_name = RENAME.get(f.suffix.lower(), f.suffix.lower())
        if out_name == ".webp" or out_name == ".png":
            out_name = ".jpg"
        out = f.with_suffix(out_name)
        img.save(out, "JPEG", quality=82, optimize=True, progressive=True)
        if out != f:
            f.unlink()
        total_after += out.stat().st_size
        print(f"OK    {out.name}  {out.stat().st_size // 1024} Ko")
    print(f"——— {total_before // 1024} Ko → {total_after // 1024} Ko")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
