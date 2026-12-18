import type { Sku } from "./types";

/** Spec keys clients commonly need to pick a commercial variant. */
export const SPEC_FIELDS = [
  { key: "material", label: "Material" },
  { key: "grade", label: "Grade / quality" },
  { key: "finish", label: "Finish" },
  { key: "diameter", label: "Diameter" },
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
