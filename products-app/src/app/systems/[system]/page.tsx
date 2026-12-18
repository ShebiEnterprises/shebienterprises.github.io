import Link from "next/link";
import { notFound } from "next/navigation";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, getSystems } from "@/lib/data";
import { inr } from "@/lib/format";
import { productOg } from "@/lib/seo";

export function generateStaticParams() {
  return Object.keys(getSystems()).map((system) => ({ system }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ system: string }>;
}) {
  const { system } = await params;
  const pack = getSystems()[system];
  if (!pack) return {};
  return productOg({
    title: `${pack.name} components & pricing`,
    description: pack.description,
    path: `/systems/${pack.slug}/`,
  });
}

export default async function SystemPage({
  params,
}: {
  params: Promise<{ system: string }>;
}) {
  const { system } = await params;
  const pack = getSystems()[system];
  if (!pack) notFound();

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: pack.name,
          description: pack.description,
          url: absoluteUrl(`/systems/${pack.slug}/`),
        }}
      />
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>Systems</span>
        <span>/</span>
        <span>{pack.name}</span>
      </nav>
      <section className="catalog-hero">
        <p className="eyebrow">System library</p>
        <h1>{pack.name}</h1>
        <p>{pack.description}</p>
        <div className="catalog-hero__actions">
          <Link href="/systems/acp/" className="btn btn-ghost">
            ACP
          </Link>
          <Link href="/systems/glazing/" className="btn btn-ghost">
            Glazing
          </Link>
          <Link href="/systems/stone/" className="btn btn-ghost">
            Stone
          </Link>
        </div>
      </section>
      <section className="section">
        <h2>Typical components</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Component</th>
                <th>Unit</th>
                <th>Price</th>
              </tr>
            </thead>
            <tbody>
              {pack.components.map((c) => (
                <tr key={c.component}>
                  <td>
                    <strong>{c.component}</strong>
                    <div className="muted">{c.requiredSpec}</div>
                  </td>
                  <td>{c.unit}</td>
                  <td>
                    <strong>{inr(c.pricing.shebiPrice)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {pack.faqs && pack.faqs.length > 0 && (
        <FaqSection
          title={`FAQs about ${pack.name}`}
          intro="What this system library covers, how to plan BOQs, and how Shebi quotes full packages."
          faqs={pack.faqs}
        />
      )}
    </>
  );
}
