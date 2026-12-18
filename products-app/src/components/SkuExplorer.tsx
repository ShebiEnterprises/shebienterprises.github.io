"use client";

import { useEffect, useMemo, useState } from "react";
import { inr } from "@/lib/format";
import type { Sku } from "@/lib/types";
import { PriceBand } from "./PriceBand";

type Props = {
  skus: Sku[];
  unit: string;
};

const PAGE_SIZE = 50;

export function SkuExplorer({ skus, unit }: Props) {
  const materials = useMemo(
    () => [...new Set(skus.map((s) => String(s.specs.material || "")).filter(Boolean))],
    [skus],
  );
  const grades = useMemo(
    () => [...new Set(skus.map((s) => String(s.specs.grade || "")).filter(Boolean))],
    [skus],
  );
  const diameters = useMemo(
    () => [...new Set(skus.map((s) => String(s.specs.diameter || "")).filter(Boolean))],
    [skus],
  );
  const finishes = useMemo(
    () => [...new Set(skus.map((s) => String(s.specs.finish || "")).filter(Boolean))],
    [skus],
  );

  const [material, setMaterial] = useState("all");
  const [grade, setGrade] = useState("all");
  const [diameter, setDiameter] = useState("all");
  const [finish, setFinish] = useState("all");
  const [qty, setQty] = useState(100);
  const [selected, setSelected] = useState<string | null>(skus[0]?.skuId ?? null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return skus.filter((s) => {
      if (material !== "all" && String(s.specs.material) !== material) return false;
      if (grade !== "all" && String(s.specs.grade) !== grade) return false;
      if (diameter !== "all" && String(s.specs.diameter) !== diameter) return false;
      if (finish !== "all" && String(s.specs.finish) !== finish) return false;
      return true;
    });
  }, [skus, material, grade, diameter, finish]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [material, grade, diameter, finish]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const rangeStart = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length);

  const active = filtered.find((s) => s.skuId === selected) || pageRows[0] || filtered[0];
  const total = active?.pricing.shebiPrice != null ? active.pricing.shebiPrice * qty : null;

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
        {materials.length > 1 && (
          <label className="field">
            <span>Material</span>
            <select value={material} onChange={(e) => setMaterial(e.target.value)}>
              <option value="all">All</option>
              {materials.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        )}
        {grades.length > 1 && (
          <label className="field">
            <span>Grade</span>
            <select value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="all">All</option>
              {grades.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        )}
        {diameters.length > 1 && (
          <label className="field">
            <span>Diameter</span>
            <select value={diameter} onChange={(e) => setDiameter(e.target.value)}>
              <option value="all">All</option>
              {diameters.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>
        )}
        {finishes.length > 1 && (
          <label className="field">
            <span>Finish</span>
            <select value={finish} onChange={(e) => setFinish(e.target.value)}>
              <option value="all">All</option>
              {finishes.map((m) => (
                <option key={m} value={m}>
                  {m}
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
              {[
                active.specs.material,
                active.specs.grade,
                active.specs.diameter,
                active.specs.length,
                active.specs.finish,
              ]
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
                <td>
                  {[
                    s.specs.diameter,
                    s.specs.length,
                    s.specs.width,
                    s.specs.thickness,
                    s.specs.finish,
                  ]
                    .filter(Boolean)
                    .join(" / ")}
                </td>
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
