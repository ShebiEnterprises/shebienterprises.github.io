#!/usr/bin/env python3
"""Generate catalog JSON + Shebi pricing export from BOQ workbook v11."""

from __future__ import annotations

import csv
import json
import math
import re
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
XLSX = ROOT / "Shebi_Enterprises_Procurement_BOQ_Tender_Library_v11.xlsx"
APP = Path(__file__).resolve().parents[1]
DATA = APP / "data"
PUBLIC_DATA = APP / "public" / "data"
EXPORTS = DATA / "exports"
MARGIN = 1.30


def slugify(text: str) -> str:
    s = (text or "").strip().lower()
    s = s.replace("æ", "ae").replace("œ", "oe")
    s = s.replace("ç", "c").replace("ñ", "n")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s or "item"


def num(v):
    if v is None or v == "":
        return None
    if isinstance(v, (int, float)):
        if isinstance(v, float) and (math.isnan(v) or math.isinf(v)):
            return None
        return float(v)
    try:
        return float(str(v).replace(",", "").strip())
    except ValueError:
        return None


def shebi(max_price):
    if max_price is None:
        return None
    return round(float(max_price) * MARGIN, 2)


def load_sheet(wb, name: str, min_cols: int = 3):
    ws = wb[name]
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return [], []
    header_idx = 0
    for i, r in enumerate(rows[:40]):
        non = [c for c in r if c is not None and str(c).strip() != ""]
        if len(non) >= min_cols:
            header_idx = i
            break
    header = list(rows[header_idx])
    while header and header[-1] is None:
        header.pop()
    headers = [
        str(h).strip() if h is not None else f"col_{i}" for i, h in enumerate(header)
    ]
    data = []
    for r in rows[header_idx + 1 :]:
        if any(c is not None and str(c).strip() != "" for c in r[: len(headers)]):
            data.append(
                {headers[i]: (r[i] if i < len(r) else None) for i in range(len(headers))}
            )
    return headers, data


def pricing_from_row(r: dict) -> dict:
    lo = num(r.get("Market_Low_INR") or r.get("Market_Min_INR") or r.get("Market_Min_INR_pc"))
    mid = num(
        r.get("Market_Median_INR")
        or r.get("Market_Avg_INR")
        or r.get("Market_Avg_INR_pc")
        or r.get("Latest_Rate_INR")
        or r.get("NonBranded_Rate_INR")
        or r.get("Rate_INR")
    )
    hi = num(
        r.get("Market_High_INR")
        or r.get("Market_Max_INR")
        or r.get("Market_Max_INR_pc")
        or mid
        or lo
    )
    if hi is None and mid is not None:
        hi = mid
    if mid is None and hi is not None:
        mid = hi
    if lo is None and mid is not None:
        lo = round(mid * 0.4, 2)
    return {
        "marketMin": lo,
        "marketAvg": mid,
        "marketMax": hi,
        "shebiPrice": shebi(hi),
        "currency": "INR",
        "confidence": "low_proxy",
        "status": "indicative",
    }


TRADE_BLURBS = {
    "Fasteners": {
        "description": "Bolts, screws, rivets and threaded fasteners for ACP, glazing, stone and metal façade packages in Mumbai.",
        "used": "panel fixing, subframe joints, flashings and secondary steel connections on cladding and curtain-wall works",
    },
    "Brackets": {
        "description": "L, Z, T, U and adjustable façade brackets for stone, ACP and curtain-wall support systems.",
        "used": "stone kerf support, ACP cassette hangers, curtain-wall cleats and custom MS/SS fabricated supports",
    },
    "Stone cladding": {
        "description": "Natural stone, kerf clamps, anchors and mechanical fixing hardware for dry and wet stone façades.",
        "used": "granite, marble and limestone cladding on high-rise and commercial envelopes",
    },
    "Glazing": {
        "description": "Glass types, spider fittings, pressure plates, gaskets and sealants for curtain wall and structural glazing.",
        "used": "unitised and stick curtain walls, canopies, glass doors and façade weather sealing",
    },
    "Fixings": {
        "description": "Specialist façade fixings and connectors that bridge brackets, panels and primary structure.",
        "used": "transferring cladding loads to concrete or steel back-up walls",
    },
    "Metalwork": {
        "description": "MS, SS, aluminium and GI sections, plates and tubes for façade metalwork and custom fabrication.",
        "used": "subframes, flashings, framing and fabricated accessories",
    },
    "Anchors": {
        "description": "Mechanical and chemical anchors for fixing brackets and façade supports into concrete or masonry.",
        "used": "bracket base plates, stone supports and structural attachments on site",
    },
    "ACP": {
        "description": "ACP panels, solid aluminium sheet, extrusions and cassette accessories for aluminium composite façades.",
        "used": "ventilated cladding, signage panels and rainscreen packages",
    },
    "Consumables": {
        "description": "Sealants, tapes, resins and site consumables that complete façade and cladding installations.",
        "used": "weather sealing, bonding, chemical anchoring and finishing details",
    },
    "Finishes & access": {
        "description": "Protective finishes and access-related supply items that support façade installation quality.",
        "used": "coating, protection and site finishing of metal and cladding packages",
    },
}


def trade_blurb(trade: str) -> dict:
    return TRADE_BLURBS.get(
        trade,
        {
            "description": f"Supply and indicative pricing for {trade.lower()} used on Shebi cladding, glazing and façade projects.",
            "used": "façade, cladding and fabrication packages",
        },
    )


def use_cases_from_notes(
    notes: str,
    item: str,
    trade: str,
    category: str,
    materials: list[str] | None = None,
    grades: list[str] | None = None,
) -> list[str]:
    blurb = trade_blurb(trade)
    mat_txt = ", ".join((materials or [])[:4]) or "project-approved materials"
    grade_txt = ", ".join((grades or [])[:4]) or "specified grades"
    base = [
        f"{item} is a {category.lower()} product under {trade.lower()}, typically used for {blurb['used']}.",
        f"On drawings it is selected by material ({mat_txt}), grade ({grade_txt}), finish and dimensions to match engineer approval.",
        f"Specified for {trade.lower()} packages where {item.lower()} is required on façade and cladding works in Mumbai and surrounding projects.",
        "Quoted as an indicative Shebi supply rate; confirm pack, GST, freight, brand and lead time before purchase order.",
    ]
    if notes:
        first = str(notes).split(".")[0].strip()
        if first and len(first) > 20:
            base.insert(0, first[:220] + ("." if not first.endswith(".") else ""))
    # de-dupe while preserving order
    seen = set()
    out = []
    for line in base:
        key = line.lower()
        if key in seen:
            continue
        seen.add(key)
        out.append(line)
    return out[:6]


def faqs_for_item(
    item: str,
    unit: str,
    trade: str,
    category: str,
    sku_count: int,
    materials: list[str] | None = None,
    grades: list[str] | None = None,
    finishes: list[str] | None = None,
) -> list[dict]:
    blurb = trade_blurb(trade)
    mats = ", ".join((materials or [])[:5]) or "as specified on drawings"
    grds = ", ".join((grades or [])[:5]) or "project-approved grades"
    fins = ", ".join((finishes or [])[:4]) or "mill, HDG, passivated or coated finishes as applicable"
    return [
        {
            "q": f"What is {item}?",
            "a": (
                f"{item} is a commercial supply item in the {category} category under {trade}. "
                f"It is used for {blurb['used']}. Shebi Enterprises lists {sku_count} selectable "
                f"variants so planners can match grade, size and finish to the BOQ."
            ),
        },
        {
            "q": f"Where is {item} used on a project?",
            "a": (
                f"Typical use is within {trade.lower()} packages — {blurb['used']}. "
                f"Exact placement follows the façade consultant or structural engineer’s fixing schedule "
                f"and approved shop drawings."
            ),
        },
        {
            "q": f"How do I choose the right {item} variant?",
            "a": (
                f"Filter by material ({mats}), grade/quality ({grds}), finish ({fins}) and size fields "
                f"shown on this page or in the price estimator. Pick the SKU that matches drawings, then "
                f"confirm make, pack and corrosion class on the formal quote."
            ),
        },
        {
            "q": f"What materials and grades are available for {item}?",
            "a": (
                f"Catalog options commonly include materials such as {mats} and grades such as {grds}. "
                f"Availability of every combination depends on fabrication and brand; custom sizes can be quoted."
            ),
        },
        {
            "q": f"What is the catalog price for {item}?",
            "a": (
                "The “from” price is the lowest indicative Shebi Enterprises rate among listed variants. "
                "Other grades and sizes may cost more. Final quotation depends on quantity, finish, brand, "
                "destination and current mill/import rates."
            ),
        },
        {
            "q": f"What unit is {item} sold in?",
            "a": (
                f"Catalog unit is typically {unit}. Carton, bundle or running-metre packs and landed freight "
                f"are confirmed when you request a quote."
            ),
        },
        {
            "q": "Does the price include GST, freight and installation?",
            "a": (
                "No. Catalog figures are indicative supply rates. GST, packing, freight, scaffolding and "
                "installation labour are confirmed separately on the project quotation."
            ),
        },
        {
            "q": "Are these rates fixed tender rates?",
            "a": (
                "No. Catalog prices are indicative for BOQ planning. Use Request Quote or share estimator "
                "output for a project-specific offer valid for a stated period."
            ),
        },
        {
            "q": f"Can Shebi fabricate or customize {item}?",
            "a": (
                "Yes for many bracket, plate and metalwork items. Share drawings, hole slots, bend radius, "
                "finish and quantity. Use the MS fabrication builder for common L/Z/plate shapes, or request "
                "a custom quote for special assemblies."
            ),
        },
        {
            "q": "How do I get a formal quote for this product?",
            "a": (
                "Add the selected SKU in the price estimator, or open Request Quote with drawings/BOQ lines. "
                "Shebi Enterprises (Mumbai) will confirm rate, lead time, GST and delivery."
            ),
        },
    ]


def faqs_for_trade(trade: str, count: int, category_names: list[str]) -> list[dict]:
    blurb = trade_blurb(trade)
    cats = ", ".join(category_names[:6]) or "the listed categories"
    return [
        {
            "q": f"What does the {trade} catalog cover?",
            "a": (
                f"{blurb['description']} This hub lists {count:,} SKUs across categories such as {cats}, "
                f"with indicative Shebi pricing for planning."
            ),
        },
        {
            "q": f"Where are {trade.lower()} products used?",
            "a": (
                f"They are used for {blurb['used']}. Select a category or product guide to match "
                f"materials and sizes to your drawings."
            ),
        },
        {
            "q": f"How should I pick products inside {trade}?",
            "a": (
                "Open a product guide, filter grade/size/finish, then add the SKU in the estimator "
                "or send the shortlist for a formal quote. Do not use catalog rates as locked tender rates."
            ),
        },
        {
            "q": "Are Shebi catalog rates inclusive of GST and freight?",
            "a": (
                "No. Rates are indicative supply prices. GST, freight, packing and installation are "
                "confirmed on the project quotation."
            ),
        },
        {
            "q": f"Can I get bulk or project pricing for {trade.lower()}?",
            "a": (
                "Yes. Share BOQ quantities, delivery location and preferred brands. Shebi Enterprises "
                "issues a formal offer with validity, lead time and commercial terms."
            ),
        },
        {
            "q": "Does Shebi supply only in Mumbai?",
            "a": (
                "Shebi Enterprises is based in Mumbai and supplies façade and cladding materials to "
                "projects across India, subject to logistics and lead time on quote."
            ),
        },
    ]


def faqs_for_category(trade: str, category: str, count: int, item_names: list[str]) -> list[dict]:
    blurb = trade_blurb(trade)
    items_txt = ", ".join(item_names[:8]) or "the product guides listed above"
    return [
        {
            "q": f"What is included under {category}?",
            "a": (
                f"This {trade} category groups {count:,} SKUs such as {items_txt}. "
                f"Each product guide explains use, variants and indicative pricing."
            ),
        },
        {
            "q": f"Where is {category.lower()} used?",
            "a": (
                f"Within {trade.lower()} packages — typically for {blurb['used']}. "
                f"Choose the product that matches the fixing schedule or BOQ description."
            ),
        },
        {
            "q": f"How do I compare options in {category}?",
            "a": (
                "Open each product guide to filter material, grade and size, or add candidates in the "
                "price estimator to build an indicative package total."
            ),
        },
        {
            "q": "Are category prices the final project rates?",
            "a": (
                "No. Prices on these pages are indicative for planning. Request a formal quote for "
                "quantity breaks, brand and delivery."
            ),
        },
        {
            "q": f"Can Shebi help shortlist {category.lower()} for my façade?",
            "a": (
                "Yes. Share drawings, stone/ACP/glazing system notes and preferred corrosion class. "
                "We will recommend SKUs and issue a commercial offer."
            ),
        },
    ]


def faqs_for_system(name: str, description: str, component_names: list[str]) -> list[dict]:
    comps = ", ".join(component_names[:8]) or "the listed components"
    return [
        {
            "q": f"What is the {name} library?",
            "a": f"{description} Typical components include {comps}.",
        },
        {
            "q": f"How do I use {name} for BOQ planning?",
            "a": (
                "Review indicative component rates, then open related product guides or the estimator "
                "to select exact SKUs and quantities for your package."
            ),
        },
        {
            "q": "Do system rates include installation?",
            "a": (
                "No. Figures are indicative supply rates for planning. Installation, scaffolding, "
                "GST and freight are quoted separately."
            ),
        },
        {
            "q": f"Can Shebi supply a full {name} package?",
            "a": (
                "Yes. Share system drawings, brands and quantities. Shebi Enterprises can quote panels, "
                "subframe, hardware and consumables as a coordinated package."
            ),
        },
        {
            "q": "Are these rates locked for tender?",
            "a": (
                "Catalog/system rates are indicative only. Formal quotations state validity, taxes "
                "and commercial conditions."
            ),
        },
    ]


def dump(path: Path, obj, also_public: bool = True):
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(obj, ensure_ascii=False, indent=2) + "\n"
    path.write_text(text, encoding="utf-8")
    print("wrote", path.relative_to(APP), f"({path.stat().st_size // 1024} KB)")
    if also_public:
        pub = PUBLIC_DATA / path.relative_to(DATA)
        pub.parent.mkdir(parents=True, exist_ok=True)
        pub.write_text(text, encoding="utf-8")


def main():
    if not XLSX.exists():
        raise SystemExit(f"Missing workbook: {XLSX}")

    DATA.mkdir(parents=True, exist_ok=True)
    EXPORTS.mkdir(parents=True, exist_ok=True)
    (DATA / "skus").mkdir(parents=True, exist_ok=True)

    wb = openpyxl.load_workbook(XLSX, data_only=True, read_only=True)

    _, sku_rows = load_sheet(wb, "SKU_Master")
    _, bracket_rows = load_sheet(wb, "Brackets")
    _, fab_rows = load_sheet(wb, "Fabrication_Rate_Card")
    _, ms_rows = load_sheet(wb, "MS_Materials")
    _, raw_rows = load_sheet(wb, "Raw_Material_Rates")
    _, labour_rows = load_sheet(wb, "Labour_Rates")
    _, equip_rows = load_sheet(wb, "Execution_Equipment_Rates")
    _, acp_rows = load_sheet(wb, "ACP_System")
    _, glazing_rows = load_sheet(wb, "Glazing_System")
    _, stone_rows = load_sheet(wb, "Stone_Cladding")
    _, fab_templates = load_sheet(wb, "Custom_Fab_Costing")
    wb.close()

    skus = []
    trade_counts = defaultdict(int)
    cat_map = defaultdict(lambda: defaultdict(int))  # trade -> category -> count
    item_map = {}  # (trade, category, item) -> agg

    for r in sku_rows:
        trade = str(r.get("Trade") or "Other").strip()
        category = str(r.get("Category") or "General").strip()
        item = str(r.get("Item") or "Item").strip()
        trade_slug = slugify(trade)
        category_slug = slugify(category)
        item_slug = slugify(item)
        pricing = pricing_from_row(r)
        sku = {
            "skuId": str(r.get("SKU_ID") or "").strip(),
            "trade": trade,
            "tradeSlug": trade_slug,
            "category": category,
            "categorySlug": category_slug,
            "item": item,
            "itemSlug": item_slug,
            "specs": {
                "material": r.get("Material"),
                "grade": r.get("Grade"),
                "standard": r.get("Standard"),
                "diameter": r.get("Diameter"),
                "length": r.get("Length"),
                "width": r.get("Width"),
                "height": r.get("Height"),
                "thickness": r.get("Thickness"),
                "finish": r.get("Finish"),
            },
            "unit": str(r.get("Unit") or "piece"),
            "pricing": pricing,
            "brand": r.get("Brand"),
            "notes": r.get("Notes"),
            "imageAlt": r.get("Image_Alt_Text") or f"{item} {r.get('Material') or ''}".strip(),
            "active": str(r.get("Active") or "Y").upper() == "Y",
        }
        skus.append(sku)
        trade_counts[trade] += 1
        cat_map[trade][category] += 1

        key = (trade, category, item)
        if key not in item_map:
            item_map[key] = {
                "item": item,
                "itemSlug": item_slug,
                "trade": trade,
                "tradeSlug": trade_slug,
                "category": category,
                "categorySlug": category_slug,
                "unit": sku["unit"],
                "skuCount": 0,
                "mins": [],
                "avgs": [],
                "maxs": [],
                "shebis": [],
                "materials": set(),
                "grades": set(),
                "finishes": set(),
                "diameters": set(),
                "notes": sku["notes"],
            }
        agg = item_map[key]
        agg["skuCount"] += 1
        if pricing["marketMin"] is not None:
            agg["mins"].append(pricing["marketMin"])
        if pricing["marketAvg"] is not None:
            agg["avgs"].append(pricing["marketAvg"])
        if pricing["marketMax"] is not None:
            agg["maxs"].append(pricing["marketMax"])
        if pricing["shebiPrice"] is not None:
            agg["shebis"].append(pricing["shebiPrice"])
        for field, bag in (
            ("material", "materials"),
            ("grade", "grades"),
            ("finish", "finishes"),
            ("diameter", "diameters"),
        ):
            v = sku["specs"].get(field)
            if v:
                bag_set = agg[bag]
                if len(bag_set) < 40:
                    bag_set.add(str(v))

    # Item list first so trade/category FAQs can reference product names
    items = []
    for agg in item_map.values():
        lo = min(agg["mins"]) if agg["mins"] else None
        mid = (sum(agg["avgs"]) / len(agg["avgs"])) if agg["avgs"] else None
        hi = max(agg["maxs"]) if agg["maxs"] else None
        # "From" price = lowest variant Shebi rate (not the most expensive SKU).
        shebi_from = min(agg["shebis"]) if agg["shebis"] else shebi(hi)
        shebi_to = max(agg["shebis"]) if agg["shebis"] else shebi_from
        if mid is not None:
            mid = round(mid, 2)
        materials = sorted(agg["materials"])
        grades = sorted(agg["grades"])
        finishes = sorted(agg["finishes"])
        items.append(
            {
                "item": agg["item"],
                "itemSlug": agg["itemSlug"],
                "trade": agg["trade"],
                "tradeSlug": agg["tradeSlug"],
                "category": agg["category"],
                "categorySlug": agg["categorySlug"],
                "unit": agg["unit"],
                "skuCount": agg["skuCount"],
                "pricing": {
                    "marketMin": lo,
                    "marketAvg": mid,
                    "marketMax": hi,
                    "shebiPrice": shebi_from,
                    "shebiMax": shebi_to,
                    "currency": "INR",
                    "confidence": "low_proxy",
                    "status": "indicative",
                },
                "specOptions": {
                    "materials": materials,
                    "grades": grades,
                    "finishes": finishes,
                    "diameters": sorted(agg["diameters"]),
                },
                "useCases": use_cases_from_notes(
                    agg["notes"],
                    agg["item"],
                    agg["trade"],
                    agg["category"],
                    materials,
                    grades,
                ),
                "faqs": faqs_for_item(
                    agg["item"],
                    agg["unit"],
                    agg["trade"],
                    agg["category"],
                    agg["skuCount"],
                    materials,
                    grades,
                    finishes,
                ),
                "path": f"/{agg['tradeSlug']}/{agg['categorySlug']}/{agg['itemSlug']}/",
            }
        )
    items.sort(key=lambda x: (x["trade"], x["category"], x["item"]))

    trades = []
    for trade, count in sorted(trade_counts.items(), key=lambda x: -x[1]):
        cat_names = sorted(cat_map[trade].keys())
        blurb = trade_blurb(trade)
        trades.append(
            {
                "name": trade,
                "slug": slugify(trade),
                "count": count,
                "description": blurb["description"],
                "faqs": faqs_for_trade(trade, count, cat_names),
            }
        )

    categories = []
    for trade, cats in sorted(cat_map.items()):
        for category, count in sorted(cats.items(), key=lambda x: -x[1]):
            item_names = [
                i["item"]
                for i in items
                if i["trade"] == trade and i["category"] == category
            ]
            blurb = trade_blurb(trade)
            categories.append(
                {
                    "trade": trade,
                    "tradeSlug": slugify(trade),
                    "name": category,
                    "slug": slugify(category),
                    "count": count,
                    "description": (
                        f"{category} products for {trade.lower()} — used for {blurb['used']}."
                    ),
                    "faqs": faqs_for_category(trade, category, count, item_names),
                }
            )

    # Split SKUs by trade for lighter client loads
    by_trade = defaultdict(list)
    for sku in skus:
        by_trade[sku["tradeSlug"]].append(sku)
    for trade_slug, rows in by_trade.items():
        dump(DATA / "skus" / f"{trade_slug}.json", rows)
    dump(DATA / "skus.json", skus, also_public=False)

    brackets = []
    for r in bracket_rows:
        pricing = pricing_from_row(
            {
                "Market_Low_INR": r.get("Market_Min_INR_pc"),
                "Market_Median_INR": r.get("Market_Avg_INR_pc") or r.get("Rate_INR"),
                "Market_High_INR": r.get("Market_Max_INR_pc"),
            }
        )
        brackets.append(
            {
                "bracketId": r.get("Bracket_ID"),
                "type": r.get("Bracket_Type"),
                "material": r.get("Material"),
                "grade": r.get("Grade"),
                "widthMm": num(r.get("Width_mm")),
                "heightMm": num(r.get("Height_mm")),
                "thicknessMm": num(r.get("Thickness_mm")),
                "projectionMm": num(r.get("Leg_or_Projection_mm")),
                "finish": r.get("Finish"),
                "unit": r.get("Unit") or "piece",
                "pricing": pricing,
                "notes": r.get("Notes"),
                "status": r.get("Status"),
            }
        )

    fab_rate_card = []
    for r in fab_rows:
        lo, mid, hi = num(r.get("Min_Rate_INR")), num(r.get("Average_Rate_INR")), num(r.get("Max_Rate_INR"))
        fab_rate_card.append(
            {
                "operation": r.get("Operation"),
                "scope": r.get("Material_or_Scope"),
                "uom": r.get("UOM"),
                "pricing": {
                    "marketMin": lo,
                    "marketAvg": mid,
                    "marketMax": hi,
                    "shebiPrice": shebi(hi),
                    "currency": "INR",
                    "status": "indicative",
                },
                "rateBasis": r.get("Rate_Basis"),
                "conditions": r.get("Status_and_Conditions"),
            }
        )

    ms_materials = []
    for r in ms_rows:
        lo = num(r.get("Market_Min_INR_kg"))
        mid = num(r.get("Market_Avg_INR_kg"))
        hi = num(r.get("Market_Max_INR_kg"))
        ms_materials.append(
            {
                "tradeApplication": r.get("Trade_Application"),
                "family": r.get("Material_Family"),
                "description": r.get("Material_Description"),
                "grade": r.get("Grade_or_Standard"),
                "sectionSizeMm": r.get("Section_Size_mm"),
                "thicknessMm": num(r.get("Thickness_mm")),
                "weightKgM": num(r.get("Theoretical_Weight_kg_m")),
                "unit": "kg",
                "pricing": {
                    "marketMin": lo,
                    "marketAvg": mid,
                    "marketMax": hi,
                    "shebiPrice": shebi(hi),
                    "currency": "INR",
                    "status": "indicative",
                },
                "notes": r.get("Cladding_Use_Notes"),
            }
        )

    raw_materials = []
    for r in raw_rows:
        lo, mid, hi = num(r.get("Min_INR_kg")), num(r.get("Average_INR_kg")), num(r.get("Max_INR_kg"))
        raw_materials.append(
            {
                "material": r.get("Material"),
                "grade": r.get("Grade_or_Standard"),
                "form": r.get("Form"),
                "size": r.get("Thickness_or_Size"),
                "pricing": {
                    "marketMin": lo,
                    "marketAvg": mid,
                    "marketMax": hi,
                    "shebiPrice": shebi(hi),
                    "currency": "INR",
                    "status": "indicative",
                },
                "useInCalculator": r.get("Use_in_Calculator"),
            }
        )

    labour = []
    for r in labour_rows:
        lo, mid, hi = (
            num(r.get("Mumbai_Min_INR")),
            num(r.get("Mumbai_Avg_INR")),
            num(r.get("Mumbai_Max_INR")),
        )
        labour.append(
            {
                "labourId": r.get("Labour_ID"),
                "trade": r.get("Trade"),
                "activity": r.get("Activity"),
                "unit": r.get("Unit"),
                "pricing": {
                    "marketMin": lo,
                    "marketAvg": mid,
                    "marketMax": hi,
                    "shebiPrice": shebi(hi),
                    "currency": "INR",
                    "status": "indicative",
                },
                "notes": r.get("Notes"),
            }
        )
    for r in equip_rows:
        lo, mid, hi = num(r.get("Min_Rate_INR")), num(r.get("Average_Rate_INR")), num(r.get("Max_Rate_INR"))
        labour.append(
            {
                "labourId": None,
                "trade": r.get("Cost_Category"),
                "activity": r.get("Work_or_Equipment"),
                "unit": r.get("UOM"),
                "pricing": {
                    "marketMin": lo,
                    "marketAvg": mid,
                    "marketMax": hi,
                    "shebiPrice": shebi(hi),
                    "currency": "INR",
                    "status": "indicative",
                },
                "notes": r.get("Rate_Basis"),
                "source": "Execution_Equipment_Rates",
            }
        )

    def system_rows(rows, system_slug, system_name):
        out = []
        for r in rows:
            out.append(
                {
                    "system": system_name,
                    "systemSlug": system_slug,
                    "component": r.get("Component"),
                    "variants": r.get("Variants_to_quote"),
                    "brands": r.get("Brands_to_compare"),
                    "unit": r.get("Unit"),
                    "requiredSpec": r.get("Required_specification"),
                    "pricing": {
                        "marketMin": num(r.get("Market_Min_INR")),
                        "marketAvg": num(r.get("Market_Avg_INR")),
                        "marketMax": num(r.get("Market_Max_INR")),
                        "shebiPrice": shebi(num(r.get("Market_Max_INR"))),
                        "currency": "INR",
                        "status": str(r.get("Rate_Status") or "indicative"),
                    },
                    "notes": r.get("Price_Notes"),
                }
            )
        return out

    acp_components = system_rows(acp_rows, "acp", "ACP Systems")
    glazing_components = system_rows(glazing_rows, "glazing", "Glazing Systems")
    stone_components = system_rows(stone_rows, "stone", "Stone Cladding Systems")
    systems = {
        "acp": {
            "slug": "acp",
            "name": "ACP Systems",
            "description": "Aluminium composite panel components, subframe and accessories for façade packages.",
            "components": acp_components,
            "faqs": faqs_for_system(
                "ACP Systems",
                "Aluminium composite panel components, subframe and accessories for façade packages.",
                [c["component"] for c in acp_components if c.get("component")],
            ),
        },
        "glazing": {
            "slug": "glazing",
            "name": "Glazing Systems",
            "description": "Curtain wall, glass build-ups, hardware and sealants for glazing packages.",
            "components": glazing_components,
            "faqs": faqs_for_system(
                "Glazing Systems",
                "Curtain wall, glass build-ups, hardware and sealants for glazing packages.",
                [c["component"] for c in glazing_components if c.get("component")],
            ),
        },
        "stone": {
            "slug": "stone",
            "name": "Stone Cladding Systems",
            "description": "Kerf clamps, brackets, anchors and consumables for stone dry and wet cladding.",
            "components": stone_components,
            "faqs": faqs_for_system(
                "Stone Cladding Systems",
                "Kerf clamps, brackets, anchors and consumables for stone dry and wet cladding.",
                [c["component"] for c in stone_components if c.get("component")],
            ),
        },
    }

    custom_fab = []
    for r in fab_templates:
        custom_fab.append(
            {
                "assemblyType": r.get("Assembly_Type"),
                "material": r.get("Material"),
                "grade": r.get("Grade"),
                "densityKgM3": num(r.get("Density_kg_m3")),
                "defaults": {
                    "blankLengthMm": num(r.get("Blank_Length_mm")),
                    "blankWidthMm": num(r.get("Blank_Width_mm")),
                    "thicknessMm": num(r.get("Thickness_mm")),
                    "extraAreaPct": num(r.get("Developed_Flange_or_Extra_Area_%")),
                    "holeCount": num(r.get("Hole_Count")),
                    "holeDiaMm": num(r.get("Hole_Dia_mm")),
                    "bendCount": num(r.get("Bend_Count")),
                    "weldLengthMm": num(r.get("Weld_Length_mm")),
                    "qty": num(r.get("Qty_Pcs")) or 1,
                    "rawRateInrKg": num(r.get("Raw_Material_Rate_INR_kg")),
                    "wastagePct": num(r.get("Wastage_%")),
                    "cuttingInrPc": num(r.get("Cutting_INR_pc")),
                    "bendingInrPc": num(r.get("Bending_INR_pc")),
                    "drillingInrPc": num(r.get("Drilling_INR_pc")),
                    "weldingInrPc": num(r.get("Welding_INR_pc")),
                    "grindingInrPc": num(r.get("Grinding_INR_pc")),
                    "coatingInrPc": num(r.get("Coating_HDG_INR_pc")),
                    "consumablesInrPc": num(r.get("Consumables_INR_pc")),
                    "qaInrPc": num(r.get("QA_MTC_INR_pc")),
                    "designFixedInr": num(r.get("Design_Drawing_Fixed_INR")),
                    "packingFreightInrPc": num(r.get("Packing_Freight_INR_pc")),
                    "overheadPct": num(r.get("Factory_Overhead_%")),
                    "profitPct": num(r.get("Profit_%")),
                    "bulkDiscountPct": num(r.get("Bulk_Discount_%")),
                },
                "marketBand": {
                    "marketMin": num(r.get("Market_Min_INR_pc")),
                    "marketAvg": num(r.get("Market_Avg_INR_pc")),
                    "marketMax": num(r.get("Market_Max_INR_pc")),
                    "shebiPrice": shebi(num(r.get("Market_Max_INR_pc"))),
                },
                "notes": r.get("Notes"),
            }
        )

    meta = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": XLSX.name,
        "currency": "INR",
        "marginRule": "shebiPrice = marketMax * 1.30",
        "marginFactor": MARGIN,
        "skuCount": len(skus),
        "itemCount": len(items),
        "tradeCount": len(trades),
        "disclaimer": "All catalog rates are indicative for planning. Confirm pack, GST, freight, brand and lead time on formal quotation.",
        "siteBase": "https://shebienterprises.com/products",
    }

    dump(DATA / "meta.json", meta)
    dump(DATA / "trades.json", trades)
    dump(DATA / "categories.json", categories)
    dump(DATA / "items.json", items)
    dump(DATA / "brackets.json", brackets)
    dump(DATA / "fab-rate-card.json", fab_rate_card)
    dump(DATA / "ms-materials.json", ms_materials)
    dump(DATA / "raw-materials.json", raw_materials)
    dump(DATA / "labour.json", labour)
    dump(DATA / "systems.json", systems)
    dump(DATA / "custom-fab-templates.json", custom_fab)

    # CSV export for procurement
    csv_path = EXPORTS / "Website_Import_Shebi_Pricing.csv"
    with csv_path.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(
            [
                "SKU_ID",
                "Trade",
                "Category",
                "Item",
                "Unit",
                "Market_Min_INR",
                "Market_Avg_INR",
                "Market_Max_INR",
                "Shebi_Price_INR",
                "Currency",
                "Rate_Status",
            ]
        )
        for s in skus:
            p = s["pricing"]
            w.writerow(
                [
                    s["skuId"],
                    s["trade"],
                    s["category"],
                    s["item"],
                    s["unit"],
                    p["marketMin"],
                    p["marketAvg"],
                    p["marketMax"],
                    p["shebiPrice"],
                    "INR",
                    "Indicative Shebi = market max + 30%",
                ]
            )
    print("wrote", csv_path.relative_to(DATA.parent))

    # Lightweight xlsx export if openpyxl write available
    try:
        from openpyxl import Workbook

        xwb = Workbook()
        ws = xwb.active
        ws.title = "Website_Import_Shebi"
        headers = [
            "SKU_ID",
            "Trade",
            "Category",
            "Item",
            "Material",
            "Grade",
            "Unit",
            "Market_Min_INR",
            "Market_Avg_INR",
            "Market_Max_INR",
            "Shebi_Price_INR",
            "Currency",
            "Rate_Status",
        ]
        ws.append(headers)
        for s in skus:
            p = s["pricing"]
            ws.append(
                [
                    s["skuId"],
                    s["trade"],
                    s["category"],
                    s["item"],
                    s["specs"].get("material"),
                    s["specs"].get("grade"),
                    s["unit"],
                    p["marketMin"],
                    p["marketAvg"],
                    p["marketMax"],
                    p["shebiPrice"],
                    "INR",
                    "Indicative Shebi = market max + 30%",
                ]
            )
        out_xlsx = EXPORTS / "Website_Import_Shebi_Pricing.xlsx"
        xwb.save(out_xlsx)
        print("wrote", out_xlsx.relative_to(DATA.parent))
    except Exception as e:
        print("xlsx export skipped:", e)

    print(
        f"Done: {len(skus)} SKUs, {len(items)} items, {len(trades)} trades, margin x{MARGIN}"
    )


if __name__ == "__main__":
    main()
