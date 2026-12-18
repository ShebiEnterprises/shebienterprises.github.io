import type { Pricing } from "./types";

export function inr(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "-";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: value >= 100 ? 0 : 2,
  }).format(value);
}

export function shebiFromMax(max: number | null | undefined, factor = 1.3): number | null {
  if (max == null) return null;
  return Math.round(max * factor * 100) / 100;
}

export function priceLabel(p: Pricing | null | undefined): string {
  if (!p || p.shebiPrice == null) return "Quote required";
  return inr(p.shebiPrice);
}
