import type { Metadata } from "next";
import Link from "next/link";
import { CatalogSearch } from "@/components/CatalogSearch";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { getItems, getMeta, getTrades, absoluteUrl } from "@/lib/data";
import { HOME_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata: Metadata = productOg({
  title: "Shebi Products | Façade Supply Catalog & Estimator Mumbai",
  description:
    "Browse fasteners, brackets, ACP, glazing and stone products, build package estimates, or open the MS fabrication builder from Shebi Enterprises.",
  path: "/",
});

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
          description:
            "Supply catalog for façade, cladding and fabrication materials with indicative pricing.",
          url: absoluteUrl("/"),
          isPartOf: {
            "@type": "WebSite",
            name: "Shebi Enterprises",
            url: "https://shebienterprises.com/",
          },
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: "https://shebienterprises.com/img/social/og-products.jpg",
          },
        }}
      />

      <section className="catalog-hero">
        <p className="eyebrow">Shebi Enterprises · Mumbai</p>
        <h1>Products for façades, cladding &amp; custom fabrication</h1>
        <p>
          Browse {meta.skuCount.toLocaleString("en-IN")} SKUs across {meta.tradeCount}{" "}
          trades. Indicative prices are shown for planning - request a formal quote for
          your project.
        </p>
        <div className="catalog-hero__actions">
          <Link href="/tools/estimator/" className="btn btn-primary">
            Get pricing &amp; estimate
          </Link>
          <Link href="/tools/ms-fabrication/" className="btn btn-ghost">
            MS fabrication builder
          </Link>
          <Link href="/tools/quote/" className="btn btn-ghost">
            Request quote
          </Link>
          <Link href="/export-import/" className="btn btn-ghost">
            International export
          </Link>
          <Link href="/tools/quote/?intent=drawing" className="btn btn-ghost">
            Custom drawing fabrication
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
            <p>Panels, subframe and accessories with indicative pricing.</p>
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
            <p>Build L/Z brackets and plates with live pricing.</p>
          </Link>
          <Link href="/export-import/" className="tool-card">
            <h3>Export &amp; import</h3>
            <p>Documents, clearance certificates and Incoterms for overseas buyers.</p>
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>International export</h2>
        <p>
          Shebi supplies façade materials and fabricated parts for overseas projects.
          Review documents, clearance certificates and Incoterms before you ship.
        </p>
        <div className="catalog-hero__actions">
          <Link href="/export-import/" className="btn btn-primary">
            Open international export guide
          </Link>
          <Link href="/tools/quote/" className="btn btn-ghost">
            Request an export quote
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Find a product</h2>
        <p>Filter the product library, then open a guide with SKU options and pricing.</p>
        <CatalogSearch items={items} trades={trades} />
      </section>

      <FaqSection
        title="Products catalog FAQs"
        intro="What this library covers, how pricing works, and how to estimate or quote a façade package."
        faqs={HOME_FAQS}
      />
    </>
  );
}
