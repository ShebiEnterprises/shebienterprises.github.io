import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PriceBand } from "@/components/PriceBand";
import { SkuExplorer } from "@/components/SkuExplorer";
import {
  absoluteUrl,
  getItem,
  getItems,
  getSkusForItem,
  getTrade,
} from "@/lib/data";
import { inr } from "@/lib/format";

export function generateStaticParams() {
  return getItems().map((i) => ({
    trade: i.tradeSlug,
    category: i.categorySlug,
    item: i.itemSlug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ trade: string; category: string; item: string }>;
}) {
  const { trade, category, item: itemSlug } = await params;
  const item = getItem(trade, category, itemSlug);
  if (!item) return {};
  return {
    title: `${item.item} supplier pricing Mumbai`,
    description: `${item.item} for ${item.trade.toLowerCase()} — market ${inr(item.pricing.marketMin)}–${inr(item.pricing.marketMax)}, Shebi indicative ${inr(item.pricing.shebiPrice)} per ${item.unit}.`,
  };
}

export default async function ItemPage({
  params,
}: {
  params: Promise<{ trade: string; category: string; item: string }>;
}) {
  const { trade: tradeSlug, category: categorySlug, item: itemSlug } = await params;
  const trade = getTrade(tradeSlug);
  const item = getItem(tradeSlug, categorySlug, itemSlug);
  if (!trade || !item) notFound();

  const skus = getSkusForItem(tradeSlug, categorySlug, itemSlug);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.item,
    description: item.useCases[0],
    brand: { "@type": "Brand", name: "Shebi Enterprises" },
    category: `${item.trade} / ${item.category}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: item.pricing.shebiPrice,
      availability: "https://schema.org/InStock",
      url: absoluteUrl(item.path),
      priceValidUntil: "2027-12-31",
    },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: item.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Products", item: absoluteUrl("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: trade.name,
        item: absoluteUrl(`/${trade.slug}/`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: item.category,
        item: absoluteUrl(`/${trade.slug}/${item.categorySlug}/`),
      },
      {
        "@type": "ListItem",
        position: 4,
        name: item.item,
        item: absoluteUrl(item.path),
      },
    ],
  };

  return (
    <>
      <JsonLd data={productLd} />
      <JsonLd data={faqLd} />
      <JsonLd data={crumbLd} />

      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <Link href={`/${trade.slug}/`}>{trade.name}</Link>
        <span>/</span>
        <Link href={`/${trade.slug}/${item.categorySlug}/`}>{item.category}</Link>
        <span>/</span>
        <span>{item.item}</span>
      </nav>

      <section className="hero">
        <p className="eyebrow">Shebi Enterprises · {item.category}</p>
        <h1>{item.item}</h1>
        <p>
          Indicative supply guide with {item.skuCount} commercial variants. Filter
          specs below, review market bands, and use Shebi price (market high + 30%)
          for budget planning.
        </p>
        <PriceBand pricing={item.pricing} />
        <div className="hero__actions">
          <Link href="/tools/quote/" className="btn btn-primary">
            Request exact quote
          </Link>
          <Link href="/tools/estimator/" className="btn btn-ghost">
            Add in estimator
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Where it is used</h2>
        <ul className="use-cases">
          {item.useCases.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>Specifications &amp; SKU matrix</h2>
        <p>Select material, grade and size to update the Shebi indicative total.</p>
        <SkuExplorer skus={skus} unit={item.unit} />
      </section>

      <section className="section faq">
        <h2>FAQs</h2>
        {item.faqs.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
