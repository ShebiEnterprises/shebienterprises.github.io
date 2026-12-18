"use client";

import { useMemo, useState } from "react";
import { inr } from "@/lib/format";
import type { Sku } from "@/lib/types";
import { PriceBand } from "./PriceBand";

type Props = {
  skus: Sku[];
  unit: string;
};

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

  const filtered = useMemo(() => {
    return skus.filter((s) => {
      if (material !== "all" && String(s.specs.material) !== material) return false;
      if (grade !== "all" && String(s.specs.grade) !== grade) return false;
      if (diameter !== "all" && String(s.specs.diameter) !== diameter) return false;
      if (finish !== "all" && String(s.specs.finish) !== finish) return false;
      return true;
    });
  }, [skus, material, grade, diameter, finish]);

  const active = filtered.find((s) => s.skuId === selected) || filtered[0];
  const total = active?.pricing.shebiPrice != null ? active.pricing.shebiPrice * qty : null;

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
            {filtered.slice(0, 80).map((s) => (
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
          </tbody>
        </table>
        {filtered.length > 80 && (
          <p className="muted">
            Showing 80 of {filtered.length} matching SKUs. Narrow filters to refine.
          </p>
        )}
      </div>
    </div>
  );
}
