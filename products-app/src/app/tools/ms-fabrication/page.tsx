import Link from "next/link";
import { FaqSection } from "@/components/FaqSection";
import { MsFabBuilder } from "@/components/MsFabBuilder";
import { getCustomFabTemplates } from "@/lib/data";
import { MS_FAB_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: "Custom MS fabrication builder",
  description:
    "Interactive 3D MS and SS bracket and plate costing - orbit the part, drag holes and size knobs, and get indicative fabrication pricing.",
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

      <section className="catalog-hero">
        <p className="eyebrow">Shebi Enterprises · Workshop tool</p>
        <h1>Shape it. Price it. Quote it.</h1>
        <p>
          Pick an L, Z, chair or plate, orbit the 3D blank, drag gold knobs to size it,
          punch holes at the chosen diameter, or send a shop drawing to the team.
        </p>
        <div className="catalog-hero__actions">
          <a href="#fab-builder" className="btn btn-primary">
            Start building
          </a>
          <Link href="/tools/estimator/" className="btn btn-ghost">
            Use in package estimator
          </Link>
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
