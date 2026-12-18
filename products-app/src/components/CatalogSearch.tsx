"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { inr } from "@/lib/format";
import type { CatalogItem } from "@/lib/types";

type Props = {
  items: CatalogItem[];
  trades: { name: string; slug: string }[];
};

const PAGE_SIZE = 24;

export function CatalogSearch({ items, trades }: Props) {
  const [q, setQ] = useState("");
  const [trade, setTrade] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items
      .filter((i) => (trade === "all" ? true : i.tradeSlug === trade))
      .filter((i) => {
        if (!query) return true;
        const hay = `${i.item} ${i.category} ${i.trade} ${i.specOptions.materials.join(" ")}`.toLowerCase();
        return hay.includes(query);
      });
  }, [items, q, trade]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [q, trade]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const rangeStart = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length);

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
        Showing {rangeStart}–{rangeEnd} of {filtered.length} products
      </p>
      <div className="item-grid">
        {pageItems.map((item) => (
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
            <p>
              {item.category} · From {inr(item.pricing.shebiPrice)} / {item.unit}
            </p>
          </Link>
        ))}
      </div>
      {pageCount > 1 && (
        <div className="pager">
          <div className="pager__controls" role="navigation" aria-label="Product pages">
            <button
              type="button"
              className="pager__btn"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span className="muted">
              Page {page} of {pageCount}
            </span>
            <button
              type="button"
              className="pager__btn"
              disabled={page >= pageCount}
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
