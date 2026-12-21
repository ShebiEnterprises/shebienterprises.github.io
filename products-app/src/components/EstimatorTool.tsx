"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  MsFabBuilder,
  type FabEstimateLine,
  type FabTemplate,
} from "@/components/MsFabBuilder";
import { inr } from "@/lib/format";
import { loadItemSkus } from "@/lib/skuClient";
import {
  activeSpecFields,
  defaultHoleSize,
  formatSkuSpecs,
  holeSizeOptionsForThickness,
  itemNeedsHoleSize,
  optionsForField,
  pickDefaultSelection,
  resolveSku,
  type SpecKey,
  type SpecSelection,
} from "@/lib/skuFilters";
import type { CatalogItem, Sku } from "@/lib/types";

type Line = {
  id: string;
  itemPath: string;
  itemLabel: string;
  skuId: string;
  specsLabel: string;
  unit: string;
  price: number;
  qty: number;
  source: "catalog" | "custom-fab";
};

type Mode = "catalog" | "custom-fab";

type Props = {
  items: CatalogItem[];
  fabTemplates: FabTemplate[];
};

export function EstimatorTool({ items, fabTemplates }: Props) {
  const [mode, setMode] = useState<Mode>("catalog");
  const [q, setQ] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [wastage, setWastage] = useState(5);
  const [freight, setFreight] = useState(3);
  const [gst, setGst] = useState(18);

  const [activeItem, setActiveItem] = useState<CatalogItem | null>(null);
  const [skus, setSkus] = useState<Sku[]>([]);
  const [loadingSkus, setLoadingSkus] = useState(false);
  const [skuError, setSkuError] = useState<string | null>(null);
  const [selection, setSelection] = useState<SpecSelection>({});
  const [qty, setQty] = useState(10);
  const [skuPick, setSkuPick] = useState<string | null>(null);
  const [holeSize, setHoleSize] = useState("Ø10 mm");

  useEffect(() => {
    if (!activeItem) {
      setSkus([]);
      setSelection({});
      setSkuPick(null);
      setSkuError(null);
      return;
    }

    let cancelled = false;
    setLoadingSkus(true);
    setSkuError(null);
    setSkus([]);

    loadItemSkus(activeItem.tradeSlug, activeItem.categorySlug, activeItem.itemSlug)
      .then((rows) => {
        if (cancelled) return;
        setSkus(rows);
        const defaults = pickDefaultSelection(rows);
        setSelection(defaults);
        const resolved = resolveSku(rows, defaults);
        setSkuPick(resolved?.skuId ?? null);
        setHoleSize(defaultHoleSize(defaults.thickness));
        setQty(10);
      })
      .catch(() => {
        if (cancelled) return;
        setSkuError("Could not load variants for this product. Try again.");
      })
      .finally(() => {
        if (!cancelled) setLoadingSkus(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeItem]);

  const matches = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return items;
    return items.filter((i) =>
      `${i.item} ${i.trade} ${i.category}`.toLowerCase().includes(query),
    );
  }, [items, q]);

  const fields = useMemo(() => activeSpecFields(skus), [skus]);
  const needsHoleSize = itemNeedsHoleSize(skus);
  const holeSizeOptions = holeSizeOptionsForThickness(selection.thickness);
  const filtered = useMemo(() => {
    let rows = skus;
    for (const { key } of fields) {
      const wanted = selection[key];
      if (!wanted) continue;
      rows = rows.filter((s) => String(s.specs?.[key] ?? "") === wanted);
    }
    return rows;
  }, [skus, fields, selection]);

  const activeSku =
    filtered.find((s) => s.skuId === skuPick) ||
    resolveSku(skus, selection) ||
    filtered[0] ||
    null;

  useEffect(() => {
    if (!filtered.length) return;
    if (!skuPick || !filtered.some((s) => s.skuId === skuPick)) {
      setSkuPick(filtered[0].skuId);
    }
  }, [filtered, skuPick]);

  useEffect(() => {
    if (!needsHoleSize) return;
    if (!holeSizeOptions.includes(holeSize)) {
      setHoleSize(defaultHoleSize(selection.thickness));
    }
  }, [needsHoleSize, holeSizeOptions, holeSize, selection.thickness]);

  function openItem(item: CatalogItem) {
    setMode("catalog");
    setActiveItem(item);
    requestAnimationFrame(() => {
      document.getElementById("estimator-config")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  function switchMode(next: Mode) {
    setMode(next);
    if (next === "custom-fab") setActiveItem(null);
  }

  function updateSpec(key: SpecKey, value: string) {
    setSelection((prev) => {
      const next: SpecSelection = { ...prev, [key]: value };
      // Drop later fields that become invalid after this change
      const idx = fields.findIndex((f) => f.key === key);
      for (const f of fields.slice(idx + 1)) {
        const opts = optionsForField(skus, next, f.key);
        if (next[f.key] && !opts.includes(next[f.key]!)) {
          next[f.key] = opts[0];
        }
      }
      return next;
    });
  }

  function addConfigured() {
    if (!activeItem || !activeSku) return;
    const price = activeSku.pricing.shebiPrice;
    if (price == null) return;
    setLines((prev) => [
      ...prev,
      {
        id: `${activeSku.skuId}-${Date.now()}`,
        itemPath: activeItem.path,
        itemLabel: `${activeItem.item} (${activeItem.trade})`,
        skuId: activeSku.skuId,
        specsLabel: [
          formatSkuSpecs(activeSku) || "Standard variant",
          needsHoleSize ? `hole ${holeSize}` : null,
        ]
          .filter(Boolean)
          .join(" · "),
        unit: activeSku.unit || activeItem.unit,
        price,
        qty: Math.max(1, qty),
        source: "catalog",
      },
    ]);
  }

  function addFabLine(line: FabEstimateLine) {
    setLines((prev) => [
      ...prev,
      {
        id: `fab-${line.assemblyType}-${Date.now()}`,
        itemPath: "/tools/ms-fabrication/",
        itemLabel: `Custom fab · ${line.assemblyType}`,
        skuId: "CUSTOM-FAB",
        specsLabel: `${line.material} ${line.grade} · ${line.specsLabel}`.trim(),
        unit: line.unit,
        price: line.price,
        qty: line.qty,
        source: "custom-fab",
      },
    ]);
    requestAnimationFrame(() => {
      document.getElementById("estimator-lines")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  }

  const material = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const wastageAmt = material * (wastage / 100);
  const sub = material + wastageAmt;
  const freightAmt = sub * (freight / 100);
  const taxable = sub + freightAmt;
  const gstAmt = taxable * (gst / 100);
  const total = taxable + gstAmt;
  const linePreview =
    activeSku?.pricing.shebiPrice != null
      ? activeSku.pricing.shebiPrice * Math.max(1, qty)
      : null;

  return (
    <div className="panel estimator">
      <div className="estimator-modes" role="tablist" aria-label="Estimator source">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "catalog"}
          className={`estimator-modes__btn ${mode === "catalog" ? "is-active" : ""}`}
          onClick={() => switchMode("catalog")}
        >
          Catalog products
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "custom-fab"}
          className={`estimator-modes__btn ${mode === "custom-fab" ? "is-active" : ""}`}
          onClick={() => switchMode("custom-fab")}
        >
          Custom MS fabrication
        </button>
      </div>

      {mode === "catalog" && (
        <>
          <div className="form-grid">
            <label className="field" style={{ gridColumn: "1 / -1" }}>
              <span>Search products</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="e.g. Z bracket, ACP panel, chemical anchor…"
              />
            </label>
          </div>

          <p className="muted" style={{ marginTop: 0 }}>
            All catalog products are listed. Pick one, then choose every available option
            including diameter / hole size, grade and dimensions before adding it to the
            estimate.
          </p>

          <div className="item-grid" style={{ marginBottom: "0.75rem" }}>
            {matches.map((item) => {
              const selected = activeItem?.path === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  className={`item-card ${selected ? "is-selected" : ""}`}
                  onClick={() => openItem(item)}
                  style={{ textAlign: "left", cursor: "pointer" }}
                >
                  <div className="item-card__meta">
                    <span>{item.trade}</span>
                    <span>{item.skuCount} variants</span>
                  </div>
                  <h3>{item.item}</h3>
                  <p>
                    From {inr(item.pricing.shebiPrice)} / {item.unit}
                  </p>
                </button>
              );
            })}
          </div>

        </>
      )}

      {mode === "custom-fab" && (
        <div id="estimator-config" className="estimator-config reveal">
          <div className="estimator-config__head">
            <div>
              <p className="eyebrow">Custom fabrication</p>
              <h2>MS / SS fabrication calculator</h2>
              <p className="muted">
                Size blanks, bracket width, hole count and hole diameter, bends and welds,
                then add the indicative piece rate to this package estimate.
              </p>
            </div>
          </div>
          {fabTemplates.length > 0 ? (
            <MsFabBuilder
              templates={fabTemplates}
              embedded
              onAddToEstimate={addFabLine}
            />
          ) : (
            <p className="muted">
              Fabrication templates are unavailable.{" "}
              <Link href="/tools/ms-fabrication/">Open the standalone builder</Link>.
            </p>
          )}
        </div>
      )}

      {mode === "catalog" && activeItem && (
        <div id="estimator-config" className="estimator-config reveal">
          <div className="estimator-config__head">
            <div>
              <p className="eyebrow">Configure variant</p>
              <h2>{activeItem.item}</h2>
              <p className="muted">
                {activeItem.trade} · {activeItem.category} · {skus.length || activeItem.skuCount}{" "}
                commercial options
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setActiveItem(null)}
            >
              Close
            </button>
          </div>

          {loadingSkus && <p className="muted">Loading sizes, grades and rates…</p>}
          {skuError && <p className="estimator-config__error">{skuError}</p>}

          {!loadingSkus && !skuError && skus.length > 0 && (
            <>
              <div className="sku-explorer__filters">
                {fields.map(({ key, label }) => {
                  const opts = optionsForField(skus, selection, key);
                  if (opts.length === 0) return null;
                  return (
                    <label key={key} className="field">
                      <span>{label}</span>
                      <select
                        value={selection[key] || opts[0] || ""}
                        onChange={(e) => updateSpec(key, e.target.value)}
                      >
                        {opts.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                })}
                {needsHoleSize && (
                  <label className="field">
                    <span>Hole size</span>
                    <select
                      value={
                        holeSizeOptions.includes(holeSize)
                          ? holeSize
                          : holeSizeOptions[0]
                      }
                      onChange={(e) => setHoleSize(e.target.value)}
                    >
                      {holeSizeOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="field">
                  <span>Quantity ({activeItem.unit})</span>
                  <input
                    type="number"
                    min={1}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                  />
                </label>
              </div>

              {filtered.length > 1 && (
                <label className="field" style={{ marginBottom: "1rem" }}>
                  <span>
                    Matching SKUs ({filtered.length}) - pick exact option
                  </span>
                  <select
                    value={activeSku?.skuId || ""}
                    onChange={(e) => setSkuPick(e.target.value)}
                  >
                    {filtered.map((s) => (
                      <option key={s.skuId} value={s.skuId}>
                        {s.skuId} · {formatSkuSpecs(s) || "variant"} ·{" "}
                        {inr(s.pricing.shebiPrice)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {activeSku && (
                <div className="sku-explorer__summary">
                  <div>
                    <p className="eyebrow">Selected SKU</p>
                    <h3>{activeSku.skuId}</h3>
                    <p>
                      {[
                        formatSkuSpecs(activeSku) || "Standard commercial variant",
                        needsHoleSize ? `hole ${holeSize}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {activeSku.brand && (
                      <p className="muted">Brand: {activeSku.brand}</p>
                    )}
                  </div>
                  <div>
                    <div className="price-display price-display--compact">
                      <span className="price-display__label">Price / {activeSku.unit}</span>
                      <strong>{inr(activeSku.pricing.shebiPrice)}</strong>
                    </div>
                    <p className="sku-explorer__total">
                      Line total · <strong>{inr(linePreview)}</strong>
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={addConfigured}
                      disabled={activeSku.pricing.shebiPrice == null}
                    >
                      Add to estimate
                    </button>
                  </div>
                </div>
              )}

              {filtered.length === 0 && (
                <p className="muted">No SKUs match this combination. Change a filter.</p>
              )}
            </>
          )}

          {!loadingSkus && !skuError && skus.length === 0 && (
            <p className="muted">
              No variant list found for this item. You can still open the product guide
              for details.
            </p>
          )}

          <p style={{ marginTop: "0.75rem" }}>
            <Link href={activeItem.path} className="btn btn-ghost">
              Open product guide
            </Link>
          </p>
        </div>
      )}

      <div className="form-grid" style={{ marginTop: "1.5rem" }}>
        <label className="field">
          <span>Wastage %</span>
          <input
            type="number"
            value={wastage}
            onChange={(e) => setWastage(Number(e.target.value) || 0)}
          />
        </label>
        <label className="field">
          <span>Freight %</span>
          <input
            type="number"
            value={freight}
            onChange={(e) => setFreight(Number(e.target.value) || 0)}
          />
        </label>
        <label className="field">
          <span>GST %</span>
          <input
            type="number"
            value={gst}
            onChange={(e) => setGst(Number(e.target.value) || 0)}
          />
        </label>
      </div>

      <div id="estimator-lines" className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Line</th>
              <th>Variant</th>
              <th>Qty</th>
              <th>Price / unit</th>
              <th>Line total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.length === 0 && (
              <tr>
                <td colSpan={6}>
                  Add catalog SKUs or a custom MS fabrication line above to build an
                  indicative estimate.
                </td>
              </tr>
            )}
            {lines.map((l) => (
              <tr key={l.id}>
                <td>
                  <strong>{l.itemLabel}</strong>
                  <div className="muted">
                    {l.source === "custom-fab" ? "Custom fab" : l.skuId}
                  </div>
                </td>
                <td>{l.specsLabel}</td>
                <td>
                  <input
                    type="number"
                    min={1}
                    value={l.qty}
                    style={{ width: 80 }}
                    onChange={(e) =>
                      setLines((prev) =>
                        prev.map((x) =>
                          x.id === l.id
                            ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) }
                            : x,
                        ),
                      )
                    }
                  />{" "}
                  {l.unit}
                </td>
                <td>{inr(l.price)}</td>
                <td>{inr(l.price * l.qty)}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setLines((prev) => prev.filter((x) => x.id !== l.id))}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sku-explorer__summary" style={{ marginTop: "1rem" }}>
        <div>
          <p className="eyebrow">Breakdown</p>
          <p>Material: {inr(material)}</p>
          <p>Wastage: {inr(wastageAmt)}</p>
          <p>Freight: {inr(freightAmt)}</p>
          <p>GST: {inr(gstAmt)}</p>
        </div>
        <div>
          <p className="eyebrow">Indicative total</p>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "2rem",
              margin: 0,
            }}
          >
            {inr(total)}
          </h3>
          <p className="muted">Not a formal quotation. Confirm before tender.</p>
          <Link className="btn btn-primary" href="/tools/quote/">
            Request formal quote
          </Link>
          <Link className="btn btn-ghost" href="/tools/quote/?intent=drawing">
            Connect for drawing fabrication
          </Link>
        </div>
      </div>
    </div>
  );
}
