import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { PriceBand } from "@/components/PriceBand";
import { absoluteUrl, getSystems } from "@/lib/data";
import { inr } from "@/lib/format";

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
  return {
    title: `${pack.name} components & pricing`,
    description: pack.description,
  };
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
      <section className="hero">
        <p className="eyebrow">System library</p>
        <h1>{pack.name}</h1>
        <p>{pack.description}</p>
        <div className="hero__actions">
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
                <th>Min</th>
                <th>Avg</th>
                <th>Max</th>
                <th>Shebi</th>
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
                  <td>{inr(c.pricing.marketMin)}</td>
                  <td>{inr(c.pricing.marketAvg)}</td>
                  <td>{inr(c.pricing.marketMax)}</td>
                  <td>
                    <strong>{inr(c.pricing.shebiPrice)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="section">
        <h2>Price posture</h2>
        <div className="item-grid">
          {pack.components.slice(0, 6).map((c) => (
            <div key={c.component} className="item-card">
              <h3>{c.component}</h3>
              <p>{c.variants}</p>
              <PriceBand pricing={c.pricing} compact />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
