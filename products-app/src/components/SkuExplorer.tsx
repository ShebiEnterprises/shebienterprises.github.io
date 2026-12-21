"use client";

import { useEffect, useMemo, useState } from "react";
import { inr } from "@/lib/format";
import {
  activeSpecFields,
  defaultHoleSize,
  formatSkuSpecs,
  holeSizeOptionsForThickness,
  itemNeedsHoleSize,
  optionsForField,
  pickDefaultSelection,
  type SpecKey,
  type SpecSelection,
} from "@/lib/skuFilters";
import type { Sku } from "@/lib/types";
import { PriceBand } from "./PriceBand";

type Props = {
  skus: Sku[];
  unit: string;
};

const PAGE_SIZE = 50;

export function SkuExplorer({ skus, unit }: Props) {
  const fields = useMemo(() => activeSpecFields(skus), [skus]);
  const [selection, setSelection] = useState<SpecSelection>(() =>
    pickDefaultSelection(skus),
  );
  const [qty, setQty] = useState(100);
  const [selected, setSelected] = useState<string | null>(skus[0]?.skuId ?? null);
  const [page, setPage] = useState(1);
  const needsHoleSize = itemNeedsHoleSize(skus);
  const holeSizeOptions = holeSizeOptionsForThickness(selection.thickness);
  const [holeSize, setHoleSize] = useState(() =>
    defaultHoleSize(pickDefaultSelection(skus).thickness),
  );

  const filtered = useMemo(() => {
    let rows = skus;
    for (const { key } of fields) {
      const wanted = selection[key];
      if (!wanted) continue;
      rows = rows.filter((s) => String(s.specs?.[key] ?? "") === wanted);
    }
    return rows;
  }, [skus, fields, selection]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [selection]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  useEffect(() => {
    if (!filtered.length) return;
    if (!selected || !filtered.some((s) => s.skuId === selected)) {
      setSelected(filtered[0].skuId);
    }
  }, [filtered, selected]);

  useEffect(() => {
    if (!needsHoleSize) return;
    if (!holeSizeOptions.includes(holeSize)) {
      setHoleSize(defaultHoleSize(selection.thickness));
    }
  }, [needsHoleSize, holeSizeOptions, holeSize, selection.thickness]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const rangeStart = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length);

  const active = filtered.find((s) => s.skuId === selected) || pageRows[0] || filtered[0];
  const total = active?.pricing.shebiPrice != null ? active.pricing.shebiPrice * qty : null;

  function updateSpec(key: SpecKey, value: string) {
    setSelection((prev) => {
      const next: SpecSelection = { ...prev, [key]: value };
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

  function goTo(next: number) {
    setPage(Math.min(pageCount, Math.max(1, next)));
  }

  const pageButtons = useMemo(() => {
    const buttons: number[] = [];
    const window = 2;
    const start = Math.max(1, page - window);
    const end = Math.min(pageCount, page + window);
    for (let i = start; i <= end; i++) buttons.push(i);
    return buttons;
  }, [page, pageCount]);

  return (
    <div className="sku-explorer">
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
                holeSizeOptions.includes(holeSize) ? holeSize : holeSizeOptions[0]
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
          <span>Qty ({unit})</span>
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          />
        </label>
      </div>

      {active && (
        <div className="sku-explorer__summary reveal">
          <div>
            <p className="eyebrow">Selected SKU</p>
            <h3>{active.skuId}</h3>
            <p>
              {[formatSkuSpecs(active), needsHoleSize ? `hole ${holeSize}` : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div>
            <PriceBand pricing={active.pricing} />
            <p className="sku-explorer__total">
              Indicative total · <strong>{inr(total)}</strong>
            </p>
          </div>
        </div>
      )}

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Specs</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((s) => (
              <tr
                key={s.skuId}
                className={active?.skuId === s.skuId ? "is-active" : undefined}
                onClick={() => setSelected(s.skuId)}
              >
                <td>{s.skuId}</td>
                <td>{formatSkuSpecs(s)}</td>
                <td>
                  <strong>{inr(s.pricing.shebiPrice)}</strong>
                </td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={3}>No SKUs match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        <p className="muted">
          Showing {rangeStart}–{rangeEnd} of {filtered.length} SKUs
        </p>
        {pageCount > 1 && (
          <div className="pager__controls" role="navigation" aria-label="SKU pages">
            <button
              type="button"
              className="pager__btn"
              disabled={page <= 1}
              onClick={() => goTo(page - 1)}
            >
              Previous
            </button>
            {pageButtons[0] > 1 && (
              <>
                <button type="button" className="pager__btn" onClick={() => goTo(1)}>
                  1
                </button>
                {pageButtons[0] > 2 && <span className="pager__ellipsis">…</span>}
              </>
            )}
            {pageButtons.map((n) => (
              <button
                key={n}
                type="button"
                className={`pager__btn ${n === page ? "is-active" : ""}`}
                onClick={() => goTo(n)}
                aria-current={n === page ? "page" : undefined}
              >
                {n}
              </button>
            ))}
            {pageButtons[pageButtons.length - 1] < pageCount && (
              <>
                {pageButtons[pageButtons.length - 1] < pageCount - 1 && (
                  <span className="pager__ellipsis">…</span>
                )}
                <button type="button" className="pager__btn" onClick={() => goTo(pageCount)}>
                  {pageCount}
                </button>
              </>
            )}
            <button
              type="button"
              className="pager__btn"
              disabled={page >= pageCount}
              onClick={() => goTo(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
