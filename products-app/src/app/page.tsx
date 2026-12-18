import Link from "next/link";
import { CatalogSearch } from "@/components/CatalogSearch";
import { JsonLd } from "@/components/JsonLd";
import { getItems, getMeta, getTrades, absoluteUrl } from "@/lib/data";

export default function HomePage() {
  const trades = getTrades();
  const items = getItems();
  const meta = getMeta();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Shebi Enterprises Products Catalog",
          description: meta.disclaimer,
          url: absoluteUrl("/"),
          isPartOf: {
            "@type": "WebSite",
            name: "Shebi Enterprises",
            url: "https://shebienterprises.com/",
          },
        }}
      />

      <section className="hero">
        <p className="eyebrow">Shebi Enterprises · Mumbai</p>
        <h1>Products for façades, cladding &amp; custom fabrication</h1>
        <p>
          Search {meta.skuCount.toLocaleString("en-IN")} SKUs across {meta.tradeCount} trades.
          Every line shows market min, avg and max — Shebi sell price is market high + 30%.
        </p>
        <div className="hero__actions">
          <Link href="/tools/estimator/" className="btn btn-primary">
            Open estimator
          </Link>
          <Link href="/tools/ms-fabrication/" className="btn btn-ghost">
            MS fabrication builder
          </Link>
          <Link href="/tools/quote/" className="btn btn-ghost">
            Request quote
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Browse by trade</h2>
        <p>Supplier-facing hubs for planning BOQs and package estimates.</p>
        <div className="trade-grid">
          {trades.map((t) => (
            <Link key={t.slug} href={`/${t.slug}/`} className="trade-card">
              <div className="trade-card__meta">
                <span>Trade</span>
                <span>{t.count.toLocaleString("en-IN")} SKUs</span>
              </div>
              <h3>{t.name}</h3>
              <p>{t.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Systems &amp; tools</h2>
        <div className="tool-grid">
          <Link href="/systems/acp/" className="tool-card">
            <h3>ACP systems</h3>
            <p>Panels, subframe and accessories with indicative bands.</p>
          </Link>
          <Link href="/systems/glazing/" className="tool-card">
            <h3>Glazing systems</h3>
            <p>Glass, hardware and sealant components for curtain wall packages.</p>
          </Link>
          <Link href="/systems/stone/" className="tool-card">
            <h3>Stone cladding</h3>
            <p>Kerf clamps, brackets and fixing BOM guidance.</p>
          </Link>
          <Link href="/tools/ms-fabrication/" className="tool-card">
            <h3>Custom MS fab</h3>
            <p>Build L/Z brackets and plates with live Shebi sell pricing.</p>
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Find a product</h2>
        <p>Filter the SEO item library, then open a guide with SKU matrix and Shebi totals.</p>
        <CatalogSearch items={items} trades={trades} />
      </section>
    </>
  );
}
