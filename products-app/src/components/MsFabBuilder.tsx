"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import {
  defaultFabHoles,
  defaultFormedDims,
  detectFabShape,
  developedBlankMm,
  dimLabels,
  type FabHole,
} from "@/lib/fabPreview";
import { inr, shebiFromMax } from "@/lib/format";

const FabShapePreview = dynamic(
  () => import("@/components/FabShapePreview").then((m) => m.FabShapePreview),
  {
    ssr: false,
    loading: () => (
      <div className="fab-preview__stage fab-preview__stage--3d">
        <div className="fab-preview__loading">Loading 3D preview…</div>
      </div>
    ),
  },
);

export type FabTemplate = {
  assemblyType: string;
  material: string;
  grade: string;
  densityKgM3: number | null;
  defaults: Record<string, number | null>;
  notes?: string;
};

export type FabEstimateLine = {
  assemblyType: string;
  material: string;
  grade: string;
  specsLabel: string;
  unit: string;
  price: number;
  qty: number;
  weightKg: number;
};

type Props = {
  templates: FabTemplate[];
  /** When set, shows “Add to estimate” instead of only quote CTA. */
  onAddToEstimate?: (line: FabEstimateLine) => void;
  /** Compact chrome when nested inside the package estimator. */
  embedded?: boolean;
};

function n(v: number | null | undefined, fallback = 0) {
  return v == null || Number.isNaN(v) ? fallback : v;
}

function shortLabel(type: string) {
  return type
    .replace(/^Custom\s+/i, "")
    .replace(/\s+bracket$/i, "")
    .trim();
}

export function MsFabBuilder({ templates, onAddToEstimate, embedded = false }: Props) {
  const uniqueTypes = useMemo(
    () => [...new Set(templates.map((t) => t.assemblyType))],
    [templates],
  );
  const [assemblyType, setAssemblyType] = useState(uniqueTypes[0] || "");
  const materialOptions = useMemo(
    () => templates.filter((t) => t.assemblyType === assemblyType),
    [templates, assemblyType],
  );
  const [materialKey, setMaterialKey] = useState(
    () =>
      `${materialOptions[0]?.material || ""}||${materialOptions[0]?.grade || ""}`,
  );

  const base =
    materialOptions.find(
      (t) => `${t.material}||${t.grade}` === materialKey,
    ) ||
    materialOptions[0] ||
    templates[0];

  const defaults = useMemo(() => base?.defaults || {}, [base]);
  const formed0 = defaultFormedDims(uniqueTypes[0] || "");
  const [lengthMm, setLengthMm] = useState(formed0.lengthMm);
  const [widthMm, setWidthMm] = useState(formed0.widthMm);
  const [thicknessMm, setThicknessMm] = useState(
    n(defaults.thicknessMm, formed0.thicknessMm),
  );
  const [bracketWidthMm, setBracketWidthMm] = useState(formed0.bracketWidthMm);
  const [holeDiaMm, setHoleDiaMm] = useState(n(defaults.holeDiaMm, formed0.holeDiaMm));
  const [extraPct, setExtraPct] = useState(n(defaults.extraAreaPct, 0.1));
  const [fabHoles, setFabHoles] = useState<FabHole[]>(() =>
    defaultFabHoles(formed0.holeCount, uniqueTypes[0] || ""),
  );
  const holes = fabHoles.length;
  const [bends, setBends] = useState(n(defaults.bendCount, 2));
  const [weldMm, setWeldMm] = useState(n(defaults.weldLengthMm, 80));
  const [qty, setQty] = useState(n(defaults.qty, 10));
  const [rateKg, setRateKg] = useState(n(defaults.rawRateInrKg, 55));
  const [pulseKey, setPulseKey] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const density = n(base?.densityKgM3, 7850);
  const labels = dimLabels(detectFabShape(assemblyType));

  useEffect(() => {
    const opts = templates.filter((t) => t.assemblyType === assemblyType);
    const next = opts[0];
    if (!next) return;
    setMaterialKey(`${next.material}||${next.grade}`);
  }, [assemblyType, templates]);

  useEffect(() => {
    setPulseKey((k) => k + 1);
  }, [
    lengthMm,
    widthMm,
    thicknessMm,
    bracketWidthMm,
    holes,
    holeDiaMm,
    bends,
    weldMm,
    assemblyType,
    materialKey,
    fabHoles,
  ]);

  function setHoleCount(count: number) {
    const next = Math.max(0, Math.min(12, Math.round(count)));
    setFabHoles((prev) => {
      if (next === prev.length) return prev;
      if (next < prev.length) return prev.slice(0, next);
      const extras = defaultFabHoles(next, assemblyType).slice(prev.length);
      return [...prev, ...extras.map((h, i) => ({ ...h, id: `h-${Date.now()}-${i}` }))];
    });
  }

  const result = useMemo(() => {
    const extra = extraPct > 1 ? extraPct / 100 : extraPct;
    const blank = developedBlankMm(
      detectFabShape(assemblyType),
      lengthMm,
      widthMm,
      thicknessMm,
      bracketWidthMm,
    );
    const areaM2 = (blank.lengthMm / 1000) * (blank.widthMm / 1000) * (1 + extra);
    const weight = areaM2 * (thicknessMm / 1000) * density;
    const wastage = n(defaults.wastagePct, 0.08);
    const wastageFactor = wastage > 1 ? wastage / 100 : wastage;
    const material = weight * rateKg * (1 + wastageFactor);
    const cutting = n(defaults.cuttingInrPc, 12);
    const bending = n(defaults.bendingInrPc, 15) * Math.max(1, bends / 2);
    const holeFactor = Math.max(0.7, holeDiaMm / 10);
    const drilling = n(defaults.drillingInrPc, 8) * Math.max(1, holes / 2) * holeFactor;
    const welding = n(defaults.weldingInrPc, 20) * Math.max(0.5, weldMm / 80);
    const grinding = n(defaults.grindingInrPc, 8);
    const coating = n(defaults.coatingInrPc, 12);
    const consumables = n(defaults.consumablesInrPc, 8);
    const qa = n(defaults.qaInrPc, 5);
    const packing = n(defaults.packingFreightInrPc, 10);
    const designFixed = n(defaults.designFixedInr, 1500);
    const designPc = designFixed / Math.max(1, qty);
    const fabOps = cutting + bending + drilling + welding;
    const finishOps = grinding + coating + consumables + qa + packing;
    const direct =
      material + fabOps + finishOps + designPc;
    const overheadPct = n(defaults.overheadPct, 0.15);
    const profitPct = n(defaults.profitPct, 0.2);
    const oh = overheadPct > 1 ? overheadPct / 100 : overheadPct;
    const pr = profitPct > 1 ? profitPct / 100 : profitPct;
    const withOh = direct * (1 + oh);
    const sellMax = withOh * (1 + pr * 1.35);
    const price = shebiFromMax(sellMax, 1.3);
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
      fabOps,
      finishOps,
      direct,
      shebi: price,
      order: (price || 0) * qty,
    };
  }, [
    lengthMm,
    widthMm,
    thicknessMm,
    extraPct,
    assemblyType,
    bracketWidthMm,
    holes,
    holeDiaMm,
    bends,
    weldMm,
    qty,
    rateKg,
    density,
    defaults,
  ]);

  const costMax = Math.max(
    result.material,
    result.fabOps,
    result.finishOps,
    result.designPc,
    1,
  );

  function applyTemplate(type: string) {
    setAssemblyType(type);
    const t = templates.find((x) => x.assemblyType === type);
    if (!t) return;
    const nd = t.defaults;
    const formed = defaultFormedDims(type);
    setLengthMm(formed.lengthMm);
    setWidthMm(formed.widthMm);
    setThicknessMm(n(nd.thicknessMm, formed.thicknessMm));
    setBracketWidthMm(formed.bracketWidthMm);
    setHoleDiaMm(n(nd.holeDiaMm, formed.holeDiaMm));
    setExtraPct(n(nd.extraAreaPct, 0.1));
    setFabHoles(defaultFabHoles(formed.holeCount, type));
    setBends(n(nd.bendCount, 2));
    setWeldMm(n(nd.weldLengthMm, 80));
    setQty(n(nd.qty, 10));
    setRateKg(n(nd.rawRateInrKg, 55));
  }

  function applyMaterial(key: string) {
    setMaterialKey(key);
    const t = materialOptions.find((x) => `${x.material}||${x.grade}` === key);
    if (!t) return;
    if (t.defaults.rawRateInrKg != null) setRateKg(n(t.defaults.rawRateInrKg, rateKg));
  }

  function addLine() {
    if (!onAddToEstimate || result.shebi == null) return;
    const specsLabel = [
      `${lengthMm}×${widthMm}×${bracketWidthMm}×${thicknessMm} mm`,
      `${holes} holes Ø${holeDiaMm} mm`,
      `${bends} bends`,
      weldMm > 0 ? `${weldMm} mm weld` : null,
      `~${result.weight.toFixed(2)} kg`,
    ]
      .filter(Boolean)
      .join(" · ");
    onAddToEstimate({
      assemblyType: assemblyType || base?.assemblyType || "Custom fab",
      material: base?.material || "MS",
      grade: base?.grade || "",
      specsLabel,
      unit: "piece",
      price: result.shebi,
      qty: Math.max(1, qty),
      weightKg: result.weight,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  }

  const controls = (
    <>
      {!embedded && (
        <div className="fab-shape-rail" role="listbox" aria-label="Assembly type">
          {uniqueTypes.map((t) => (
            <button
              key={t}
              type="button"
              role="option"
              aria-selected={assemblyType === t}
              className={`fab-shape-chip ${assemblyType === t ? "is-active" : ""}`}
              onClick={() => applyTemplate(t)}
            >
              <span className="fab-shape-chip__glyph" aria-hidden>
                {t.toLowerCase().includes("z")
                  ? "Z"
                  : t.toLowerCase().includes("plate") ||
                      t.toLowerCase().includes("gusset") ||
                      t.toLowerCase().includes("cleat")
                    ? "▭"
                    : "L"}
              </span>
              <span>{shortLabel(t)}</span>
            </button>
          ))}
        </div>
      )}

      <div className="form-grid">
        {embedded && (
          <label className="field">
            <span>Assembly</span>
            <select value={assemblyType} onChange={(e) => applyTemplate(e.target.value)}>
              {uniqueTypes.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
        {materialOptions.length > 1 && (
          <label className="field" style={{ gridColumn: embedded ? undefined : "1 / -1" }}>
            <span>Material / grade</span>
            <select value={materialKey} onChange={(e) => applyMaterial(e.target.value)}>
              {materialOptions.map((t) => (
                <option key={`${t.material}-${t.grade}`} value={`${t.material}||${t.grade}`}>
                  {t.material} · {t.grade}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className={embedded ? "form-grid" : "fab-sliders"}>
        <label className="field fab-slider">
          <span>
            {labels.length} <strong>{lengthMm} mm</strong>
          </span>
          <input
            type="range"
            min={30}
            max={400}
            step={5}
            value={lengthMm}
            onChange={(e) => setLengthMm(+e.target.value)}
          />
          {embedded && (
            <input type="number" value={lengthMm} onChange={(e) => setLengthMm(+e.target.value)} />
          )}
        </label>
        <label className="field fab-slider">
          <span>
            {labels.width} <strong>{widthMm} mm</strong>
          </span>
          <input
            type="range"
            min={30}
            max={400}
            step={5}
            value={widthMm}
            onChange={(e) => setWidthMm(+e.target.value)}
          />
          {embedded && (
            <input type="number" value={widthMm} onChange={(e) => setWidthMm(+e.target.value)} />
          )}
        </label>
        <label className="field fab-slider">
          <span>
            Thickness <strong>{thicknessMm} mm</strong>
          </span>
          <input
            type="range"
            min={2}
            max={20}
            step={0.5}
            value={thicknessMm}
            onChange={(e) => setThicknessMm(+e.target.value)}
          />
          {embedded && (
            <input
              type="number"
              value={thicknessMm}
              onChange={(e) => setThicknessMm(+e.target.value)}
            />
          )}
        </label>
        {detectFabShape(assemblyType) !== "plate" && (
          <label className="field fab-slider">
            <span>
              {labels.span} <strong>{bracketWidthMm} mm</strong>
            </span>
            <input
              type="range"
              min={30}
              max={200}
              step={5}
              value={bracketWidthMm}
              onChange={(e) => setBracketWidthMm(+e.target.value)}
            />
          </label>
        )}
        <label className="field fab-slider">
          <span>
            Holes <strong>{holes}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={12}
            step={1}
            value={holes}
            onChange={(e) => setHoleCount(+e.target.value)}
          />
        </label>
        <label className="field fab-slider">
          <span>
            Hole size <strong>Ø {holeDiaMm} mm</strong>
          </span>
          <input
            type="range"
            min={6}
            max={28}
            step={1}
            value={holeDiaMm}
            onChange={(e) => setHoleDiaMm(+e.target.value)}
          />
        </label>
        <label className="field fab-slider">
          <span>
            Bends <strong>{bends}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={bends}
            onChange={(e) => setBends(+e.target.value)}
          />
        </label>
        <label className="field fab-slider">
          <span>
            Weld length <strong>{weldMm} mm</strong>
          </span>
          <input
            type="range"
            min={0}
            max={500}
            step={10}
            value={weldMm}
            onChange={(e) => setWeldMm(+e.target.value)}
          />
        </label>
        <label className="field fab-slider">
          <span>
            Raw rate <strong>₹{rateKg}/kg</strong>
          </span>
          <input
            type="range"
            min={35}
            max={280}
            step={5}
            value={rateKg}
            onChange={(e) => setRateKg(+e.target.value)}
          />
        </label>
        <label className="field fab-slider">
          <span>
            Quantity <strong>{qty}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={200}
            step={1}
            value={qty}
            onChange={(e) => setQty(+e.target.value)}
          />
        </label>
      </div>
    </>
  );

  const summary = (
    <div className={`sku-explorer__summary ${!embedded ? "fab-live-board" : ""}`}>
      <div>
        <p className="eyebrow">
          {base?.material} {base?.grade}
        </p>
        <p>Est. weight / pc: {result.weight.toFixed(3)} kg</p>
        {!embedded && (
          <div className="fab-cost-bars" aria-hidden>
            {[
              { label: "Material", value: result.material },
              { label: "Cut / bend / drill / weld", value: result.fabOps },
              { label: "Finish + QA + pack", value: result.finishOps },
              { label: "Design share", value: result.designPc },
            ].map((row) => (
              <div key={row.label} className="fab-cost-bars__row">
                <div className="fab-cost-bars__meta">
                  <span>{row.label}</span>
                  <span>{inr(row.value)}</span>
                </div>
                <div className="fab-cost-bars__track">
                  <span
                    className="fab-cost-bars__fill"
                    style={{ width: `${Math.max(6, (row.value / costMax) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        {embedded && (
          <>
            <p>Material: {inr(result.material)}</p>
            <p>
              Cutting / bend / drill / weld:{" "}
              {inr(result.cutting + result.bending + result.drilling + result.welding)}
            </p>
            <p>Coating + QA + packing: {inr(result.coating + result.qa + result.packing)}</p>
          </>
        )}
        <p className="muted">{base?.notes}</p>
      </div>
      <div className={!embedded ? "fab-price-panel" : undefined}>
        <p className="eyebrow">Price / pc</p>
        <div className={`price-display fab-price-pop ${pulseKey ? "is-ticking" : ""}`}>
          <span className="price-display__label">Price</span>
          <strong key={result.shebi}>{inr(result.shebi)}</strong>
        </div>
        <p className="sku-explorer__total">
          Order total · <strong>{inr(result.order)}</strong>
        </p>
        {onAddToEstimate ? (
          <div className="catalog-hero__actions" style={{ marginTop: "0.85rem" }}>
            <button
              type="button"
              className={`btn btn-primary ${justAdded ? "is-success" : ""}`}
              onClick={addLine}
              disabled={result.shebi == null}
            >
              {justAdded ? "Added to estimate ✓" : "Add custom fab to estimate"}
            </button>
            {!embedded && (
              <Link className="btn btn-ghost" href="/tools/quote/?intent=drawing">
                Send drawing for custom fab
              </Link>
            )}
          </div>
        ) : (
          <div className="catalog-hero__actions" style={{ marginTop: "0.85rem" }}>
            <Link className="btn btn-primary" href="/tools/quote/?intent=drawing">
              Send drawing for custom fab
            </Link>
            <Link className="btn btn-ghost" href="/tools/estimator/">
              Add in package estimator
            </Link>
            <a className="btn btn-ghost" href="tel:+919321598252">
              Call the fabrication team
            </a>
          </div>
        )}
      </div>
    </div>
  );

  const preview = (
    <FabShapePreview
      assemblyType={assemblyType}
      lengthMm={lengthMm}
      widthMm={widthMm}
      thicknessMm={thicknessMm}
      bracketWidthMm={bracketWidthMm}
      holeDiaMm={holeDiaMm}
      holes={fabHoles}
      bends={bends}
      weldMm={weldMm}
      onLengthChange={setLengthMm}
      onWidthChange={setWidthMm}
      onThicknessChange={setThicknessMm}
      onBracketWidthChange={setBracketWidthMm}
      onHolesChange={setFabHoles}
    />
  );

  if (embedded) {
    return (
      <div className="estimator-fab">
        <div className="estimator-fab__preview">
          <p className="eyebrow">3D part preview</p>
          {preview}
          <p className="fab-playground__hint">
            Click + Hole to add a hole immediately, or Punch on face and click the steel.
            Drag holes to place them. Hole diameter is included in the piece rate.
          </p>
        </div>
        {controls}
        {summary}
        <p className="muted" style={{ marginTop: "0.85rem" }}>
          Need fabrication from your shop drawing?{" "}
          <Link href="/tools/quote/?intent=drawing">Connect with the team</Link> or call{" "}
          <a href="tel:+919321598252">+91 93215 98252</a>.
        </p>
      </div>
    );
  }

  return (
    <div className="fab-playground">
      <div className="fab-playground__grid">
        <div className="fab-playground__visual">
          <p className="eyebrow">Live shop floor preview</p>
          <h2 className="fab-playground__title">{assemblyType || "Custom part"}</h2>
          {preview}
          <p className="fab-playground__hint">
            Orbit empty space · drag gold knobs to size · click + Hole to add · drag holes
            to place. Typical facade L-brackets are about 40-75 mm wide with Ø8-12 mm holes.
          </p>
          <div className="fab-drawing-cta panel">
            <p className="eyebrow">Custom drawing fabrication</p>
            <p>
              Have a shop drawing, hole schedule or non-standard assembly? Send it to the
              Shebi team for a workshop quote.
            </p>
            <div className="catalog-hero__actions">
              <Link className="btn btn-primary" href="/tools/quote/?intent=drawing">
                Connect with the team
              </Link>
              <a className="btn btn-ghost" href="mailto:info@shebienterprises.com?subject=Custom%20drawing%20fabrication">
                Email drawings
              </a>
              <a className="btn btn-ghost" href="tel:+919321598252">
                Call +91 93215 98252
              </a>
            </div>
          </div>
        </div>
        <div className="fab-playground__controls panel">
          <p className="eyebrow">Dial in the part</p>
          <h3 className="fab-playground__controls-title">Interactive sizing</h3>
          {controls}
          {summary}
        </div>
      </div>
    </div>
  );
}
