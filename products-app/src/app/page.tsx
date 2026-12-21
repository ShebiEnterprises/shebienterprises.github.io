import type { Metadata } from "next";
import Link from "next/link";
import { CatalogSearch } from "@/components/CatalogSearch";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { getCategories, getItems, getMeta, getTrades, absoluteUrl } from "@/lib/data";
import { HOME_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata: Metadata = productOg({
  title: "Shebi Products | Façade Supply Catalog & Estimator Mumbai",
  description:
    "Browse fasteners, brackets, ACP, glazing and stone products, build package estimates, or open the MS fabrication builder from Shebi Enterprises.",
  path: "/",
});

const FEATURED_CATEGORIES: Array<{
  tradeSlug: string;
  slug: string;
  blurb: string;
}> = [
  {
    tradeSlug: "brackets",
    slug: "facade-stone-brackets",
    blurb: "L, Z, T and adjustable brackets for stone, ACP and curtain-wall support.",
  },
  {
    tradeSlug: "fasteners",
    slug: "bolts-screws",
    blurb: "Hex bolts, Allen screws and machine screws for façade joints and frames.",
  },
  {
    tradeSlug: "stone-cladding",
    slug: "natural-stone",
    blurb: "Granite, marble and limestone supply options for dry and wet cladding.",
  },
  {
    tradeSlug: "glazing",
    slug: "glass-types",
    blurb: "Float, toughened, laminated and IGU glass for curtain wall packages.",
  },
  {
    tradeSlug: "fixings",
    slug: "special-fasteners",
    blurb: "Specialist connectors that transfer cladding loads into structure.",
  },
  {
    tradeSlug: "metalwork",
    slug: "profiles-sections",
    blurb: "MS, SS, aluminium and GI sections, plates and tubes for subframes.",
  },
  {
    tradeSlug: "anchors",
    slug: "mechanical-anchors",
    blurb: "Expansion and undercut anchors for fixing brackets into concrete.",
  },
  {
    tradeSlug: "acp",
    slug: "panels-subframe",
    blurb: "ACP sheets, solid aluminium and subframe members for cassette façades.",
  },
];

export default function HomePage() {
  const trades = getTrades();
  const items = getItems();
  const meta = getMeta();
  const categories = getCategories();
  const featuredCategories = FEATURED_CATEGORIES.map((featured) => {
    const category = categories.find(
      (c) => c.tradeSlug === featured.tradeSlug && c.slug === featured.slug,
    );
    return category ? { ...category, blurb: featured.blurb } : null;
  }).filter((c): c is NonNullable<typeof c> => Boolean(c));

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
        <div className="trade-grid trade-grid--wide">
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
        <h2>Popular categories</h2>
        <p>High-volume product groups used in façade BOQs, from brackets and fasteners to glass, stone and ACP.</p>
        <div className="trade-grid">
          {featuredCategories.map((c) => (
            <Link
              key={`${c.tradeSlug}/${c.slug}`}
              href={`/${c.tradeSlug}/${c.slug}/`}
              className="trade-card"
            >
              <div className="trade-card__meta">
                <span>{c.trade}</span>
                <span>{c.count.toLocaleString("en-IN")} SKUs</span>
              </div>
              <h3>{c.name}</h3>
              <p>{c.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Systems &amp; tools</h2>
        <p>Package hubs, estimators and quote tools for supply planning and fabrication.</p>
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
          <Link href="/tools/estimator/" className="tool-card">
            <h3>Price estimator</h3>
            <p>Add SKUs, quantities, wastage, freight and GST for a package total.</p>
          </Link>
          <Link href="/tools/quote/" className="tool-card">
            <h3>Custom quote</h3>
            <p>Send a BOQ or shortlist for a formal Shebi supply offer.</p>
          </Link>
          <Link href="/tools/quote/?intent=drawing" className="tool-card">
            <h3>Drawing fabrication</h3>
            <p>Share shop drawings for custom brackets, plates and metalwork.</p>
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
