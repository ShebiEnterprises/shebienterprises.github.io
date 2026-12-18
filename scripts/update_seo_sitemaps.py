#!/usr/bin/env python3
"""Rebuild sitemap index + sitemap-pages.xml including product hubs."""

from __future__ import annotations

import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://shebienterprises.com"
TODAY = date.today().isoformat()


def main() -> None:
    raw = (ROOT / "sitemap-pages.xml").read_text(encoding="utf-8") if (ROOT / "sitemap-pages.xml").exists() else (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    # If sitemap.xml is already an index, prefer existing pages file or fall back to seeded list
    if "<sitemapindex" in raw and not (ROOT / "sitemap-pages.xml").exists():
        raise SystemExit("sitemap-pages.xml missing; restore from git history first")

    if "<sitemapindex" in raw:
        raw = (ROOT / "sitemap-pages.xml").read_text(encoding="utf-8")

    blocks = re.findall(
        r"<url>\s*<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>\s*<priority>([^<]+)</priority>\s*</url>",
        raw,
        re.S,
    )
    urls: list[tuple[str, str, str]] = []
    seen: set[str] = set()
    for loc, lastmod, pri in blocks:
        if loc.endswith("/products/sitemap.xml"):
            continue
        if loc in seen:
            continue
        seen.add(loc)
        urls.append((loc, lastmod, pri))

    trades = json.loads((ROOT / "products-app/data/trades.json").read_text(encoding="utf-8"))
    cats = json.loads((ROOT / "products-app/data/categories.json").read_text(encoding="utf-8"))

    extras = [
        (f"{BASE}/products/", "0.9"),
        (f"{BASE}/products/tools/estimator/", "0.85"),
        (f"{BASE}/products/tools/ms-fabrication/", "0.85"),
        (f"{BASE}/products/tools/quote/", "0.85"),
        (f"{BASE}/products/systems/acp/", "0.8"),
        (f"{BASE}/products/systems/glazing/", "0.8"),
        (f"{BASE}/products/systems/stone/", "0.8"),
    ]
    for t in trades:
        extras.append((f"{BASE}/products/{t['slug']}/", "0.8"))
    for c in cats:
        extras.append((f"{BASE}/products/{c['tradeSlug']}/{c['slug']}/", "0.7"))

    for loc, pri in extras:
        if loc not in seen:
            seen.add(loc)
            urls.append((loc, TODAY, pri))

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for loc, lastmod, pri in urls:
        lm = TODAY if loc in {f"{BASE}/", f"{BASE}/products/"} else lastmod
        lines.extend(
            [
                "  <url>",
                f"    <loc>{loc}</loc>",
                f"    <lastmod>{lm}</lastmod>",
                f"    <priority>{pri}</priority>",
                "  </url>",
            ]
        )
    lines.append("</urlset>")
    (ROOT / "sitemap-pages.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")

    index = f"""<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>{BASE}/sitemap-pages.xml</loc>
    <lastmod>{TODAY}</lastmod>
  </sitemap>
  <sitemap>
    <loc>{BASE}/products/sitemap.xml</loc>
    <lastmod>{TODAY}</lastmod>
  </sitemap>
</sitemapindex>
"""
    (ROOT / "sitemap.xml").write_text(index, encoding="utf-8")
    print(f"sitemap-pages.xml: {len(urls)} urls")
    print("sitemap.xml: index -> sitemap-pages.xml + products/sitemap.xml")


if __name__ == "__main__":
    main()
