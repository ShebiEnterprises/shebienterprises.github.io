"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { inr } from "@/lib/format";
import type { CatalogItem } from "@/lib/types";

type Line = {
  id: string;
  itemPath: string;
  label: string;
  unit: string;
  shebi: number;
  qty: number;
};

type Props = {
  items: CatalogItem[];
};

export function EstimatorTool({ items }: Props) {
  const [q, setQ] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [wastage, setWastage] = useState(5);
  const [freight, setFreight] = useState(3);
  const [gst, setGst] = useState(18);

  const matches = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return items.slice(0, 8);
    return items
      .filter((i) =>
        `${i.item} ${i.trade} ${i.category}`.toLowerCase().includes(query),
      )
      .slice(0, 12);
  }, [items, q]);

  function addItem(item: CatalogItem) {
    if (item.pricing.shebiPrice == null) return;
    setLines((prev) => [
      ...prev,
      {
        id: `${item.itemSlug}-${Date.now()}`,
        itemPath: item.path,
        label: `${item.item} (${item.trade})`,
        unit: item.unit,
        shebi: item.pricing.shebiPrice!,
        qty: 10,
      },
    ]);
  }

  const material = lines.reduce((s, l) => s + l.shebi * l.qty, 0);
  const wastageAmt = material * (wastage / 100);
  const sub = material + wastageAmt;
  const freightAmt = sub * (freight / 100);
  const taxable = sub + freightAmt;
  const gstAmt = taxable * (gst / 100);
  const total = taxable + gstAmt;

  return (
    <div className="panel">
      <div className="form-grid">
        <label className="field" style={{ gridColumn: "1 / -1" }}>
          <span>Add product</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search item guides…"
          />
        </label>
      </div>
      <div className="item-grid" style={{ marginBottom: "1.25rem" }}>
        {matches.map((item) => (
          <button
            key={item.path}
            type="button"
            className="item-card"
            onClick={() => addItem(item)}
            style={{ textAlign: "left", cursor: "pointer" }}
          >
            <h3>{item.item}</h3>
            <p>
              {item.trade} · Shebi {inr(item.pricing.shebiPrice)}
            </p>
          </button>
        ))}
      </div>

      <div className="form-grid">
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

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Line</th>
              <th>Qty</th>
              <th>Shebi / unit</th>
              <th>Line total</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.length === 0 && (
              <tr>
                <td colSpan={5}>Add products to build an indicative estimate.</td>
              </tr>
            )}
            {lines.map((l) => (
              <tr key={l.id}>
                <td>{l.label}</td>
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
                <td>{inr(l.shebi)}</td>
                <td>{inr(l.shebi * l.qty)}</td>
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
          <p>Material (Shebi): {inr(material)}</p>
          <p>Wastage: {inr(wastageAmt)}</p>
          <p>Freight: {inr(freightAmt)}</p>
          <p>GST: {inr(gstAmt)}</p>
        </div>
        <div>
          <p className="eyebrow">Indicative total</p>
          <h3 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", margin: 0 }}>
            {inr(total)}
          </h3>
          <p className="muted">Not a formal quotation. Confirm before tender.</p>
          <Link className="btn btn-primary" href="/tools/quote/">
            Request formal quote
          </Link>

        </div>
      </div>
    </div>
  );
}
