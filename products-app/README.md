# Shebi Products Catalog

Next.js static app exported to `../products/` and served at `https://shebienterprises.com/products/`.

## Commands

```bash
npm run generate:data   # xlsx → JSON + Shebi pricing export
npm run build           # regenerate data + static export to out/
npm run build:site      # build + copy out/ → ../products/
npm run dev             # local dev at http://localhost:3000/products/
```

## Pricing rule

`shebiPrice = marketMax × 1.30` (indicative). Market min / avg / max are retained on every sellable line.

## Source workbook

`../Shebi_Enterprises_Procurement_BOQ_Tender_Library_v11.xlsx` (read-only). Procurement export:

`data/exports/Website_Import_Shebi_Pricing.xlsx`
