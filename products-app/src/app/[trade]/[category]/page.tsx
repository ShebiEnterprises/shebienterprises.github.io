import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PriceBand } from "@/components/PriceBand";
import {
  absoluteUrl,
  getCategories,
  getItemsForCategory,
  getTrade,
} from "@/lib/data";

export function generateStaticParams() {
  return getCategories().map((c) => ({
    trade: c.tradeSlug,
    category: c.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trade: string; category: string }>;
}) {
  const { trade, category } = await params;
  const cat = getCategories().find(
    (c) => c.tradeSlug === trade && c.slug === category,
  );
  if (!cat) return {};
  return {
    title: `${cat.name} | ${cat.trade}`,
    description: `Indicative Shebi supply pricing for ${cat.name} under ${cat.trade}.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ trade: string; category: string }>;
}) {
  const { trade: tradeSlug, category: categorySlug } = await params;
  const trade = getTrade(tradeSlug);
  const cat = getCategories().find(
    (c) => c.tradeSlug === tradeSlug && c.slug === categorySlug,
  );
  if (!trade || !cat) notFound();

  const items = getItemsForCategory(tradeSlug, categorySlug);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: `${cat.name} | ${trade.name}`,
          url: absoluteUrl(`/${trade.slug}/${cat.slug}/`),
        }}
      />
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <Link href={`/${trade.slug}/`}>{trade.name}</Link>
        <span>/</span>
        <span>{cat.name}</span>
      </nav>
      <section className="hero">
        <p className="eyebrow">{trade.name}</p>
        <h1>{cat.name}</h1>
        <p>
          {cat.count} SKUs across {items.length} product guides. Prices show market
          min / avg / max with Shebi at market high + 30%.
        </p>
      </section>
      <section className="section">
        <div className="item-grid">
          {items.map((item) => (
            <Link key={item.itemSlug} href={item.path} className="item-card">
              <div className="item-card__meta">
                <span>{item.unit}</span>
                <span>{item.skuCount} variants</span>
              </div>
              <h3>{item.item}</h3>
              <PriceBand pricing={item.pricing} />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
