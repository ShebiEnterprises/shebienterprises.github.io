import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import {
  absoluteUrl,
  getCategories,
  getItemsForCategory,
  getTrade,
} from "@/lib/data";
import { inr } from "@/lib/format";
import { productOg } from "@/lib/seo";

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
  return productOg({
    title: `${cat.name} | ${cat.trade} products`,
    description: `Indicative supply pricing for ${cat.name} under ${cat.trade} from Shebi Enterprises, Mumbai.`,
    path: `/${cat.tradeSlug}/${cat.slug}/`,
  });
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
      <section className="catalog-hero">
        <p className="eyebrow">{trade.name}</p>
        <h1>{cat.name}</h1>
        <p>
          {cat.description ||
            `${cat.count} SKUs across ${items.length} product guides with indicative pricing.`}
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
              <p>From {inr(item.pricing.shebiPrice)}</p>
            </Link>
          ))}
        </div>
      </section>

      {cat.faqs && cat.faqs.length > 0 && (
        <FaqSection
          title={`FAQs about ${cat.name}`}
          intro={`What belongs in this category, where it is used, and how to shortlist products for your BOQ.`}
          faqs={cat.faqs}
        />
      )}
    </>
  );
}
