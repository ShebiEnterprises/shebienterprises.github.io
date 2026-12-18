"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { inr, shebiFromMax } from "@/lib/format";

type Template = {
  assemblyType: string;
  material: string;
  grade: string;
  densityKgM3: number | null;
  defaults: Record<string, number | null>;
  notes?: string;
};

type Props = {
  templates: Template[];
};

function n(v: number | null | undefined, fallback = 0) {
  return v == null || Number.isNaN(v) ? fallback : v;
}

export function MsFabBuilder({ templates }: Props) {
  const uniqueTypes = [...new Set(templates.map((t) => t.assemblyType))];
  const [assemblyType, setAssemblyType] = useState(uniqueTypes[0] || "");
  const base =
    templates.find((t) => t.assemblyType === assemblyType) || templates[0];

  const defaults = useMemo(() => base?.defaults || {}, [base]);
  const [lengthMm, setLengthMm] = useState(n(defaults.blankLengthMm, 150));
  const [widthMm, setWidthMm] = useState(n(defaults.blankWidthMm, 100));
  const [thicknessMm, setThicknessMm] = useState(n(defaults.thicknessMm, 5));
  const [extraPct, setExtraPct] = useState(n(defaults.extraAreaPct, 0.1));
  const [holes, setHoles] = useState(n(defaults.holeCount, 2));
  const [bends, setBends] = useState(n(defaults.bendCount, 2));
  const [weldMm, setWeldMm] = useState(n(defaults.weldLengthMm, 80));
  const [qty, setQty] = useState(n(defaults.qty, 10));
  const [rateKg, setRateKg] = useState(n(defaults.rawRateInrKg, 55));
  const density = n(base?.densityKgM3, 7850);

  const result = useMemo(() => {
    const extra = extraPct > 1 ? extraPct / 100 : extraPct;
    const areaM2 = (lengthMm / 1000) * (widthMm / 1000) * (1 + extra);
    const weight = areaM2 * (thicknessMm / 1000) * density;
    const wastage = n(defaults.wastagePct, 0.08);
    const wastageFactor = wastage > 1 ? wastage / 100 : wastage;
    const material = weight * rateKg * (1 + wastageFactor);
    const cutting = n(defaults.cuttingInrPc, 12);
    const bending = n(defaults.bendingInrPc, 15) * Math.max(1, bends / 2);
    const drilling = n(defaults.drillingInrPc, 8) * Math.max(1, holes / 2);
    const welding = n(defaults.weldingInrPc, 20) * Math.max(0.5, weldMm / 80);
    const grinding = n(defaults.grindingInrPc, 8);
    const coating = n(defaults.coatingInrPc, 12);
    const consumables = n(defaults.consumablesInrPc, 8);
    const qa = n(defaults.qaInrPc, 5);
    const packing = n(defaults.packingFreightInrPc, 10);
    const designFixed = n(defaults.designFixedInr, 1500);
    const designPc = designFixed / Math.max(1, qty);
    const direct =
      material +
      cutting +
      bending +
      drilling +
      welding +
      grinding +
      coating +
      consumables +
      qa +
      packing +
      designPc;
    const overheadPct = n(defaults.overheadPct, 0.15);
    const profitPct = n(defaults.profitPct, 0.2);
    const oh = overheadPct > 1 ? overheadPct / 100 : overheadPct;
    const pr = profitPct > 1 ? profitPct / 100 : profitPct;
    const withOh = direct * (1 + oh);
    const sellMin = withOh * (1 + pr * 0.6);
    const sellAvg = withOh * (1 + pr);
    const sellMax = withOh * (1 + pr * 1.35);
    const shebi = shebiFromMax(sellMax, 1.3);
    return {
      weight,
      material,
      cutting,
      bending,
      drilling,
      welding,
      grinding,
      coating,
      consumables,
      qa,
      packing,
      designPc,
      direct,
      sellMin,
      sellAvg,
      sellMax,
      shebi,
      order: (shebi || 0) * qty,
    };
  }, [
    lengthMm,
    widthMm,
    thicknessMm,
    extraPct,
    holes,
    bends,
    weldMm,
    qty,
    rateKg,
    density,
    defaults,
  ]);

  return (
    <div className="panel">
      <div className="form-grid">
        <label className="field">
          <span>Assembly</span>
          <select
            value={assemblyType}
            onChange={(e) => {
              setAssemblyType(e.target.value);
              const t = templates.find((x) => x.assemblyType === e.target.value);
              if (!t) return;
              const nd = t.defaults;
              setLengthMm(n(nd.blankLengthMm, 150));
              setWidthMm(n(nd.blankWidthMm, 100));
              setThicknessMm(n(nd.thicknessMm, 5));
              setExtraPct(n(nd.extraAreaPct, 0.1));
              setHoles(n(nd.holeCount, 2));
              setBends(n(nd.bendCount, 2));
              setWeldMm(n(nd.weldLengthMm, 80));
              setQty(n(nd.qty, 10));
              setRateKg(n(nd.rawRateInrKg, 55));
            }}
          >
            {uniqueTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Blank L (mm)</span>
          <input type="number" value={lengthMm} onChange={(e) => setLengthMm(+e.target.value)} />
        </label>
        <label className="field">
          <span>Blank W (mm)</span>
          <input type="number" value={widthMm} onChange={(e) => setWidthMm(+e.target.value)} />
        </label>
        <label className="field">
          <span>Thickness (mm)</span>
          <input
            type="number"
            value={thicknessMm}
            onChange={(e) => setThicknessMm(+e.target.value)}
          />
        </label>
        <label className="field">
          <span>Holes</span>
          <input type="number" value={holes} onChange={(e) => setHoles(+e.target.value)} />
        </label>
        <label className="field">
          <span>Bends</span>
          <input type="number" value={bends} onChange={(e) => setBends(+e.target.value)} />
        </label>
        <label className="field">
          <span>Weld length (mm)</span>
          <input type="number" value={weldMm} onChange={(e) => setWeldMm(+e.target.value)} />
        </label>
        <label className="field">
          <span>Raw rate ₹/kg</span>
          <input type="number" value={rateKg} onChange={(e) => setRateKg(+e.target.value)} />
        </label>
        <label className="field">
          <span>Quantity</span>
          <input type="number" value={qty} onChange={(e) => setQty(+e.target.value)} />
        </label>
      </div>

      <div className="sku-explorer__summary">
        <div>
          <p className="eyebrow">
            {base?.material} {base?.grade}
          </p>
          <p>Est. weight / pc: {result.weight.toFixed(3)} kg</p>
          <p>Material: {inr(result.material)}</p>
          <p>Cutting / bend / drill / weld: {inr(result.cutting + result.bending + result.drilling + result.welding)}</p>
          <p>Coating + QA + packing: {inr(result.coating + result.qa + result.packing)}</p>
          <p className="muted">{base?.notes}</p>
        </div>
        <div>
          <p className="eyebrow">Sell band / pc</p>
          <p>
            Min {inr(result.sellMin)} · Avg {inr(result.sellAvg)} · Max{" "}
            {inr(result.sellMax)}
          </p>
          <div className="price-band__shebi" style={{ marginTop: "0.75rem" }}>
            <span className="price-band__shebi-label">Shebi / pc</span>
            <strong>{inr(result.shebi)}</strong>
          </div>
          <p className="sku-explorer__total">
            Order total · <strong>{inr(result.order)}</strong>
          </p>
          <Link className="btn btn-primary" href="/tools/quote/">
            Request fabrication quote
          </Link>

        </div>
      </div>
    </div>
  );
}
