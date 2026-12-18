import { readFileSync } from "fs";
import path from "path";
import type {
  CatalogItem,
  Category,
  Meta,
  Sku,
  SystemPack,
  Trade,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(path.join(DATA_DIR, file), "utf8")) as T;
}

export function getMeta(): Meta {
  return readJson("meta.json");
}

export function getTrades(): Trade[] {
  return readJson("trades.json");
}

export function getCategories(): Category[] {
  return readJson("categories.json");
}

export function getItems(): CatalogItem[] {
  return readJson("items.json");
}

export function getSystems(): Record<string, SystemPack> {
  return readJson("systems.json");
}

export function getTrade(slug: string): Trade | undefined {
  return getTrades().find((t) => t.slug === slug);
}

export function getCategoriesForTrade(tradeSlug: string): Category[] {
  return getCategories().filter((c) => c.tradeSlug === tradeSlug);
}

export function getItemsForTrade(tradeSlug: string): CatalogItem[] {
  return getItems().filter((i) => i.tradeSlug === tradeSlug);
}

export function getItemsForCategory(
  tradeSlug: string,
  categorySlug: string,
): CatalogItem[] {
  return getItems().filter(
    (i) => i.tradeSlug === tradeSlug && i.categorySlug === categorySlug,
  );
}

export function getItem(
  tradeSlug: string,
  categorySlug: string,
  itemSlug: string,
): CatalogItem | undefined {
  return getItems().find(
    (i) =>
      i.tradeSlug === tradeSlug &&
      i.categorySlug === categorySlug &&
      i.itemSlug === itemSlug,
  );
}

export function getSkusForTrade(tradeSlug: string): Sku[] {
  return readJson(`skus/${tradeSlug}.json`);
}

export function getSkusForItem(
  tradeSlug: string,
  categorySlug: string,
  itemSlug: string,
): Sku[] {
  return getSkusForTrade(tradeSlug).filter(
    (s) => s.categorySlug === categorySlug && s.itemSlug === itemSlug,
  );
}

export function getFabRateCard() {
  return readJson<
    {
      operation: string;
      scope: string;
      uom: string;
      pricing: {
        marketMin: number | null;
        marketAvg: number | null;
        marketMax: number | null;
        shebiPrice: number | null;
      };
    }[]
  >("fab-rate-card.json");
}

export function getCustomFabTemplates() {
  return readJson<
    {
      assemblyType: string;
      material: string;
      grade: string;
      densityKgM3: number | null;
      defaults: Record<string, number | null>;
      marketBand: {
        marketMin: number | null;
        marketAvg: number | null;
        marketMax: number | null;
        shebiPrice: number | null;
      };
      notes?: string;
    }[]
  >("custom-fab-templates.json");
}

export function getMsMaterials() {
  return readJson<
    {
      description: string;
      family: string;
      grade: string;
      pricing: {
        marketMin: number | null;
        marketAvg: number | null;
        marketMax: number | null;
        shebiPrice: number | null;
      };
      densityHint?: number;
    }[]
  >("ms-materials.json");
}

export function absoluteUrl(pathWithinProducts: string): string {
  const base = "https://shebienterprises.com/products";
  const p = pathWithinProducts.startsWith("/")
    ? pathWithinProducts
    : `/${pathWithinProducts}`;
  return `${base}${p}`;
}
