import type { MetadataRoute } from "next";
import { getCategories, getItems, getSystems, getTrades } from "@/lib/data";

const BASE = "https://shebienterprises.com/products";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${BASE}/tools/estimator/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE}/tools/ms-fabrication/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE}/tools/quote/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${BASE}/export-import/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  for (const s of Object.values(getSystems())) {
    entries.push({
      url: `${BASE}/systems/${s.slug}/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  for (const t of getTrades()) {
    entries.push({
      url: `${BASE}/${t.slug}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });
  }

  for (const c of getCategories()) {
    entries.push({
      url: `${BASE}/${c.tradeSlug}/${c.slug}/`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  for (const i of getItems()) {
    entries.push({
      url: `${BASE}${i.path}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.65,
    });
  }

  return entries;
}
