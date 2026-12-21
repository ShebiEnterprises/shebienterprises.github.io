import type { Sku } from "./types";

/** Spec keys clients commonly need to pick a commercial variant. */
export const SPEC_FIELDS = [
  { key: "material", label: "Material" },
  { key: "grade", label: "Grade / quality" },
  { key: "finish", label: "Finish" },
  { key: "diameter", label: "Diameter / hole size" },
  { key: "length", label: "Length" },
  { key: "width", label: "Width" },
  { key: "height", label: "Height" },
  { key: "thickness", label: "Thickness" },
  { key: "standard", label: "Standard" },
] as const;

export type SpecKey = (typeof SPEC_FIELDS)[number]["key"];
export type SpecSelection = Partial<Record<SpecKey, string>>;

export function specValue(sku: Sku, key: string): string {
  const v = sku.specs?.[key];
  if (v == null || v === "") return "";
  return String(v);
}

export function uniqueSpecValues(skus: Sku[], key: string): string[] {
  const values = new Set<string>();
  for (const s of skus) {
    const v = specValue(s, key);
    if (v) values.add(v);
  }
  return [...values].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
  );
}

/** Fields that actually vary across the given SKU set. */
export function activeSpecFields(skus: Sku[]) {
  return SPEC_FIELDS.filter((f) => uniqueSpecValues(skus, f.key).length > 0);
}

export function filterSkus(skus: Sku[], selection: SpecSelection): Sku[] {
  return skus.filter((s) =>
    SPEC_FIELDS.every(({ key }) => {
      const wanted = selection[key];
      if (!wanted || wanted === "all") return true;
      return specValue(s, key) === wanted;
    }),
  );
}

/**
 * Options for one field given the other selected filters
 * (so cascading selects never offer impossible combos).
 */
export function optionsForField(
  skus: Sku[],
  selection: SpecSelection,
  field: SpecKey,
): string[] {
  const withoutField: SpecSelection = { ...selection, [field]: undefined };
  return uniqueSpecValues(filterSkus(skus, withoutField), field);
}

export function formatSkuSpecs(sku: Sku): string {
  return SPEC_FIELDS.map(({ key }) => specValue(sku, key))
    .filter(Boolean)
    .join(" · ");
}

export function pickDefaultSelection(skus: Sku[]): SpecSelection {
  if (!skus.length) return {};
  const first = skus[0];
  const selection: SpecSelection = {};
  for (const { key } of activeSpecFields(skus)) {
    const v = specValue(first, key);
    if (v) selection[key] = v;
  }
  return selection;
}

/** Prefer exact match; else first remaining after filters. */
export function resolveSku(skus: Sku[], selection: SpecSelection): Sku | null {
  const matched = filterSkus(skus, selection);
  if (matched.length === 0) return skus[0] ?? null;
  return matched[0];
}

const HOLE_SIZE_ITEM =
  /bracket|plate|cleat|clamp|gusset|angle|clip|hook|connector|anchor|fixing|kerf|rail|pin/i;

/** True when catalog SKUs have no diameter field but the part is drilled. */
export function itemNeedsHoleSize(skus: Sku[]): boolean {
  if (!skus.length) return false;
  if (skus.some((s) => specValue(s, "diameter"))) return false;
  const sample = skus[0];
  const hay = `${sample.item} ${sample.category} ${sample.trade}`;
  return HOLE_SIZE_ITEM.test(hay);
}

export function holeSizeOptionsForThickness(thickness?: string): string[] {
  const t = Number.parseFloat(thickness || "") || 0;
  if (t >= 10) return ["Ø12 mm", "Ø13 mm", "Ø18 mm", "Ø22 mm"];
  if (t >= 8) return ["Ø10 mm", "Ø12 mm", "Ø13 mm", "Ø18 mm"];
  if (t >= 5) return ["Ø8 mm", "Ø10 mm", "Ø12 mm", "Ø13 mm"];
  return ["Ø6.5 mm", "Ø8 mm", "Ø10 mm", "Ø12 mm"];
}

export function defaultHoleSize(thickness?: string): string {
  const opts = holeSizeOptionsForThickness(thickness);
  const t = Number.parseFloat(thickness || "") || 5;
  if (t <= 3) return opts.includes("Ø8 mm") ? "Ø8 mm" : opts[0];
  if (t <= 4) return opts.includes("Ø10 mm") ? "Ø10 mm" : opts[0];
  if (t <= 6) return opts.includes("Ø12 mm") ? "Ø12 mm" : opts[0];
  if (t <= 8) return opts.includes("Ø13 mm") ? "Ø13 mm" : opts[0];
  return opts.includes("Ø18 mm") ? "Ø18 mm" : opts[opts.length - 1];
}
