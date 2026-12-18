"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PriceBand } from "./PriceBand";
import type { CatalogItem } from "@/lib/types";

type Props = {
  items: CatalogItem[];
  trades: { name: string; slug: string }[];
};

export function CatalogSearch({ items, trades }: Props) {
  const [q, setQ] = useState("");
  const [trade, setTrade] = useState("all");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items
      .filter((i) => (trade === "all" ? true : i.tradeSlug === trade))
      .filter((i) => {
        if (!query) return true;
        const hay = `${i.item} ${i.category} ${i.trade} ${i.specOptions.materials.join(" ")}`.toLowerCase();
        return hay.includes(query);
      })
      .slice(0, 48);
  }, [items, q, trade]);

  return (
    <section className="catalog-search reveal">
      <div className="catalog-search__controls">
        <label className="field">
          <span>Search products</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="e.g. hex bolt, L bracket, ACP…"
            autoComplete="off"
          />
        </label>
        <label className="field">
          <span>Trade</span>
          <select value={trade} onChange={(e) => setTrade(e.target.value)}>
            <option value="all">All trades</option>
            {trades.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="catalog-search__count">
        Showing {filtered.length}
        {q || trade !== "all" ? " matches" : " featured items"}
      </p>
      <div className="item-grid">
        {filtered.map((item) => (
          <Link
            key={`${item.tradeSlug}-${item.categorySlug}-${item.itemSlug}`}
            href={item.path}
            className="item-card"
          >
            <div className="item-card__meta">
              <span>{item.trade}</span>
              <span>{item.skuCount} SKUs</span>
            </div>
            <h3>{item.item}</h3>
            <p>{item.category}</p>
            <PriceBand pricing={item.pricing} compact />
          </Link>
        ))}
      </div>
    </section>
  );
}
