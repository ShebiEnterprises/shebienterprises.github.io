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


def use_cases_from_notes(notes: str, item: str, trade: str) -> list[str]:
    base = [
        f"Specified for {trade.lower()} packages where {item.lower()} is required on façade and cladding works.",
        "Selected by grade, finish and dimensions to match project drawings and engineer approval.",
        "Quoted as an indicative Shebi supply rate; confirm pack, GST, freight and exact make before PO.",
    ]
    if notes:
        first = str(notes).split(".")[0].strip()
        if first and len(first) > 20:
            base.insert(0, first[:220] + ("." if not first.endswith(".") else ""))
    return base[:4]


def faqs_for_item(item: str, unit: str) -> list[dict]:
    return [
        {
            "q": f"What is the Shebi price for {item}?",
            "a": "Shebi Enterprises pricing is set at market high + 30% as an indicative sell rate. Final quotation depends on quantity, finish, brand and delivery location.",
        },
        {
            "q": f"What unit is {item} sold in?",
            "a": f"Catalog unit is typically {unit}. Pack sizes and landed freight are confirmed on quote.",
        },
        {
            "q": "Are these rates fixed tender rates?",
            "a": "No. Rates in this library are modelled budget proxies for planning. Use Request Quote for a project-specific offer.",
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

    trades = []
    for trade, count in sorted(trade_counts.items(), key=lambda x: -x[1]):
        trades.append(
            {
                "name": trade,
                "slug": slugify(trade),
                "count": count,
                "description": f"Supply and indicative pricing for {trade.lower()} used on Shebi cladding, glazing and façade projects.",
            }
        )

    categories = []
    for trade, cats in sorted(cat_map.items()):
        for category, count in sorted(cats.items(), key=lambda x: -x[1]):
            categories.append(
                {
                    "trade": trade,
                    "tradeSlug": slugify(trade),
                    "name": category,
                    "slug": slugify(category),
                    "count": count,
                }
            )

    items = []
    for agg in item_map.values():
        lo = min(agg["mins"]) if agg["mins"] else None
        mid = (sum(agg["avgs"]) / len(agg["avgs"])) if agg["avgs"] else None
        hi = max(agg["maxs"]) if agg["maxs"] else None
        if mid is not None:
            mid = round(mid, 2)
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
                    "shebiPrice": shebi(hi),
                    "currency": "INR",
                    "confidence": "low_proxy",
                    "status": "indicative",
                },
                "specOptions": {
                    "materials": sorted(agg["materials"]),
                    "grades": sorted(agg["grades"]),
                    "finishes": sorted(agg["finishes"]),
                    "diameters": sorted(agg["diameters"]),
                },
                "useCases": use_cases_from_notes(agg["notes"], agg["item"], agg["trade"]),
                "faqs": faqs_for_item(agg["item"], agg["unit"]),
                "path": f"/{agg['tradeSlug']}/{agg['categorySlug']}/{agg['itemSlug']}/",
            }
        )
    items.sort(key=lambda x: (x["trade"], x["category"], x["item"]))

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

    systems = {
        "acp": {
            "slug": "acp",
            "name": "ACP Systems",
            "description": "Aluminium composite panel components, subframe and accessories for façade packages.",
            "components": system_rows(acp_rows, "acp", "ACP Systems"),
        },
        "glazing": {
            "slug": "glazing",
            "name": "Glazing Systems",
            "description": "Curtain wall, glass build-ups, hardware and sealants for glazing packages.",
            "components": system_rows(glazing_rows, "glazing", "Glazing Systems"),
        },
        "stone": {
            "slug": "stone",
            "name": "Stone Cladding Systems",
            "description": "Kerf clamps, brackets, anchors and consumables for stone dry and wet cladding.",
            "components": system_rows(stone_rows, "stone", "Stone Cladding Systems"),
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
        "disclaimer": "All rates are indicative budget proxies for planning. Shebi Enterprises sell price is market high + 30%. Confirm pack, GST, freight, brand and lead time on formal quotation.",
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
