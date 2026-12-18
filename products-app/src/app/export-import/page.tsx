import Link from "next/link";
import { ExportDocChecklist } from "@/components/ExportDocChecklist";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/data";
import {
  BUYER_CHECKLIST,
  CLEARANCE_CERTS,
  EXPORT_DOCS,
  EXPORT_IMPORT_FAQS,
  EXPORT_IMPORT_META,
  EXPORT_PRODUCTS,
  IMPORT_DOCS,
  INCOTERMS,
  PACKING_NOTES,
  PROCESS_STEPS,
} from "@/lib/exportImportContent";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: `${EXPORT_IMPORT_META.title} | Shebi Products`,
  description: EXPORT_IMPORT_META.description,
  path: EXPORT_IMPORT_META.path,
});

export default function ExportImportPage() {
  const howToLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to export or import Shebi façade materials",
    description: EXPORT_IMPORT_META.description,
    step: PROCESS_STEPS.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.title,
      text: s.detail,
    })),
  };

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "International façade material export from India",
    provider: {
      "@type": "Organization",
      name: "Shebi Enterprises",
      url: "https://shebienterprises.com/",
    },
    areaServed: "Worldwide",
    url: absoluteUrl(EXPORT_IMPORT_META.path),
    description: EXPORT_IMPORT_META.description,
  };

  return (
    <>
      <JsonLd data={howToLd} />
      <JsonLd data={serviceLd} />

      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>Export &amp; import</span>
      </nav>

      <section className="catalog-hero export-hero">
        <p className="eyebrow">Shebi Enterprises · Mumbai gateway</p>
        <h1>International export &amp; import</h1>
        <p>
          Everything buyers and project teams need to move façade fasteners, brackets, ACP,
          glazing accessories and custom fabrication across borders — documents, clearance
          certificates, Incoterms, packing and the step-by-step process.
        </p>
        <div className="catalog-hero__actions">
          <Link href="/tools/quote/" className="btn btn-primary">
            Request export quote
          </Link>
          <a href="#documents" className="btn btn-ghost">
            View document packs
          </a>
          <Link href="/tools/estimator/" className="btn btn-ghost">
            Build material list
          </Link>
        </div>
      </section>

      <section className="section">
        <h2>Who this page is for</h2>
        <p>
          Overseas importers, Gulf / Africa / SEA project buyers, Indian exporters coordinating
          with Shebi, consultants specifying certified material packs, and site teams receiving
          containers or air freight.
        </p>
        <div className="trade-grid">
          <div className="trade-card">
            <div className="trade-card__meta">
              <span>Outbound</span>
              <span>From India</span>
            </div>
            <h3>Export with Shebi</h3>
            <p>
              We prepare commercial, packing, origin and quality documents and coordinate Indian
              customs with your forwarder under the agreed Incoterm.
            </p>
          </div>
          <div className="trade-card">
            <div className="trade-card__meta">
              <span>Inbound</span>
              <span>Your country</span>
            </div>
            <h3>Import into your market</h3>
            <p>
              Use this guide with your destination broker for duty, licences, standards evidence
              and port release — Shebi supplies the supporting certificate pack.
            </p>
          </div>
          <div className="trade-card">
            <div className="trade-card__meta">
              <span>Projects</span>
              <span>Global sites</span>
            </div>
            <h3>Project-ready supply</h3>
            <p>
              MTCs, CoO, inspection releases and ISPM-15 packing can be aligned to consultant or
              employer document schedules.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>What we commonly ship abroad</h2>
        <p>Catalog and fabricated lines from the Shebi products library, packed for export.</p>
        <div className="tool-grid">
          {EXPORT_PRODUCTS.map((p) => (
            <div key={p.title} className="tool-card">
              <h3>{p.title}</h3>
              <p>{p.detail}</p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: "1rem" }}>
          <Link href="/" className="btn btn-ghost">
            Browse full product catalog
          </Link>
        </p>
      </section>

      <section className="section" id="incoterms">
        <h2>Incoterms we can quote</h2>
        <p>
          Confirm the term on your enquiry so freight, insurance and risk transfer are clear before
          PO.
        </p>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Term</th>
                <th>Meaning</th>
                <th>Typical use</th>
              </tr>
            </thead>
            <tbody>
              {INCOTERMS.map((t) => (
                <tr key={t.code}>
                  <td>
                    <strong>{t.code}</strong>
                  </td>
                  <td>{t.name}</td>
                  <td>{t.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section" id="process">
        <h2>Export process — start to site</h2>
        <ol className="export-steps">
          {PROCESS_STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" id="clearance">
        <h2>Clearance certificates &amp; document packs</h2>
        <p>
          These are the certificate families most often requested for façade hardware and
          fabricated steel/aluminium exports. Exact sets depend on destination HS codes and your
          contract.
        </p>
        <div className="trade-grid">
          {CLEARANCE_CERTS.map((pack) => (
            <div key={pack.title} className="trade-card">
              <h3>{pack.title}</h3>
              <ul className="use-cases">
                {pack.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="muted" style={{ marginTop: "1rem" }}>
          Disclaimer: Requirements vary by country, carrier and product. This page is planning
          guidance — your CHA/customs broker and Shebi will confirm the final document list on the
          export quote.
        </p>
      </section>

      <section className="section" id="documents">
        <h2>Full document directory</h2>
        <p>
          Interactive checklist for export-from-India papers and destination import clearance
          items.
        </p>
        <ExportDocChecklist exportDocs={EXPORT_DOCS} importDocs={IMPORT_DOCS} />
      </section>

      <section className="section">
        <h2>Packing &amp; logistics</h2>
        <ul className="use-cases">
          {PACKING_NOTES.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      <section className="section">
        <h2>What to send with your export enquiry</h2>
        <ul className="use-cases">
          {BUYER_CHECKLIST.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        <div className="catalog-hero__actions" style={{ marginTop: "1.25rem" }}>
          <Link href="/tools/quote/" className="btn btn-primary">
            Request export / import quote
          </Link>
          <Link href="/tools/ms-fabrication/" className="btn btn-ghost">
            Custom fab for export
          </Link>
          <a className="btn btn-ghost" href="mailto:info@shebienterprises.com">
            Email info@shebienterprises.com
          </a>
        </div>
      </section>

      <FaqSection
        title="Export &amp; import FAQs"
        intro="Documents, clearance, Incoterms and who handles Indian vs destination customs."
        faqs={EXPORT_IMPORT_FAQS}
      />
    </>
  );
}
