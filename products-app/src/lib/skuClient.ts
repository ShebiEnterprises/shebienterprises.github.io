import type { Sku } from "./types";

const cache = new Map<string, Promise<Sku[]>>();

/** Public data lives under Next basePath `/products`. */
const DATA_BASE = "/products/data";

export function loadTradeSkus(tradeSlug: string): Promise<Sku[]> {
  const existing = cache.get(tradeSlug);
  if (existing) return existing;

  const promise = fetch(`${DATA_BASE}/skus/${tradeSlug}.json`)
    .then(async (res) => {
      if (!res.ok) throw new Error(`Could not load SKUs for ${tradeSlug}`);
      return (await res.json()) as Sku[];
    })
    .catch((err) => {
      cache.delete(tradeSlug);
      throw err;
    });

  cache.set(tradeSlug, promise);
  return promise;
}

export async function loadItemSkus(
  tradeSlug: string,
  categorySlug: string,
  itemSlug: string,
): Promise<Sku[]> {
  const all = await loadTradeSkus(tradeSlug);
  return all.filter(
    (s) => s.categorySlug === categorySlug && s.itemSlug === itemSlug,
  );
}
