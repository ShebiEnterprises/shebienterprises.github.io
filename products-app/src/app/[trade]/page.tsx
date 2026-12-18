import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import {
  absoluteUrl,
  getCategoriesForTrade,
  getItemsForTrade,
  getTrade,
  getTrades,
} from "@/lib/data";
import { inr } from "@/lib/format";
import { productOg } from "@/lib/seo";

export function generateStaticParams() {
  return getTrades().map((t) => ({ trade: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const { trade } = await params;
  const t = getTrade(trade);
  if (!t) return {};
  return productOg({
    title: `${t.name} supply catalog Mumbai`,
    description: t.description,
    path: `/${t.slug}/`,
  });
}

export default async function TradePage({
  params,
}: {
  params: Promise<{ trade: string }>;
}) {
  const { trade: tradeSlug } = await params;
  const trade = getTrade(tradeSlug);
  if (!trade) notFound();

  const categories = getCategoriesForTrade(tradeSlug);
  const items = getItemsForTrade(tradeSlug);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${trade.name} | Shebi Products`,
          url: absoluteUrl(`/${trade.slug}/`),
        }}
      />
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>{trade.name}</span>
      </nav>
      <section className="catalog-hero">
        <p className="eyebrow">Trade hub</p>
        <h1>{trade.name}</h1>
        <p>
          {trade.description} {trade.count.toLocaleString("en-IN")} SKUs with
          indicative pricing for planning.
        </p>
      </section>

      <section className="section">
        <h2>Categories</h2>
        <div className="trade-grid">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/${trade.slug}/${c.slug}/`}
              className="trade-card"
            >
              <div className="trade-card__meta">
                <span>Category</span>
                <span>{c.count} SKUs</span>
              </div>
              <h3>{c.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Product guides</h2>
        <div className="item-grid">
          {items.map((item) => (
            <Link key={item.itemSlug} href={item.path} className="item-card">
              <div className="item-card__meta">
                <span>{item.category}</span>
                <span>{item.skuCount} SKUs</span>
              </div>
              <h3>{item.item}</h3>
              <p>
                From {inr(item.pricing.shebiPrice)} / {item.unit}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {trade.faqs && trade.faqs.length > 0 && (
        <FaqSection
          title={`FAQs about ${trade.name}`}
          intro={`What this trade covers, where products are used, and how to plan pricing with Shebi Enterprises.`}
          faqs={trade.faqs}
        />
      )}
    </>
  );
}
