#!/usr/bin/env python3
"""Normalize the legacy www host to the repository canonical GARHY TECH host."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGETS = (
    ROOT / "apps/storefront/src/routes/__root.tsx",
    ROOT / "apps/storefront/src/routes/rebranding.ma-store-to-garhy-tech.tsx",
    ROOT / "wp-content/themes/gt-marketplace-theme/inc/live-cutover.php",
)

old = "https://" + "www" + ".garhy.ai"
new = "https://garhy.ai"
total = 0

for path in TARGETS:
    text = path.read_text()
    count = text.count(old)
    if count:
        path.write_text(text.replace(old, new))
        total += count
        print(f"normalized {count} canonical reference(s): {path.relative_to(ROOT)}")

if total == 0:
    raise SystemExit("No legacy www canonical references found in expected surfaces")

print(f"normalized {total} canonical reference(s) in total")
