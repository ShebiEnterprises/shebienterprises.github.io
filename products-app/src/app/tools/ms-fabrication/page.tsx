import Link from "next/link";
import { FaqSection } from "@/components/FaqSection";
import { MsFabBuilder } from "@/components/MsFabBuilder";
import { getCustomFabTemplates } from "@/lib/data";
import { MS_FAB_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: "Custom MS fabrication builder",
  description:
    "Interactive MS and SS bracket and plate costing — drag sizes, watch the live preview, and get indicative fabrication pricing.",
  path: "/tools/ms-fabrication/",
});

export default function MsFabPage() {
  const templates = getCustomFabTemplates();
  return (
    <>
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>MS fabrication</span>
      </nav>

      <section className="fab-hero">
        <div className="fab-hero__copy">
          <p className="eyebrow">Shebi Enterprises · Workshop tool</p>
          <h1>Shape it. Price it. Quote it.</h1>
          <p>
            Pick an L, Z or plate, drag blank size, holes and bends, and watch the
            steel preview and indicative piece rate update live.
          </p>
          <div className="catalog-hero__actions">
            <a href="#fab-builder" className="btn btn-primary">
              Start building
            </a>
            <Link href="/tools/estimator/" className="btn btn-ghost">
              Use in package estimator
            </Link>
          </div>
        </div>
        <div className="fab-hero__orbit" aria-hidden>
          <span className="fab-hero__spark fab-hero__spark--1" />
          <span className="fab-hero__spark fab-hero__spark--2" />
          <span className="fab-hero__spark fab-hero__spark--3" />
          <div className="fab-hero__badge">
            <strong>Live</strong>
            <span>preview + costing</span>
          </div>
        </div>
      </section>

      <div id="fab-builder">
        <MsFabBuilder templates={templates} />
      </div>

      <FaqSection
        title="MS fabrication FAQs"
        intro="What you can size in the builder, what drives cost, and how to get a workshop quotation."
        faqs={MS_FAB_FAQS}
      />
    </>
  );
}
