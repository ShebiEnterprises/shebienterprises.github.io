import Link from "next/link";
import { FaqSection } from "@/components/FaqSection";
import { MsFabBuilder } from "@/components/MsFabBuilder";
import { getCustomFabTemplates } from "@/lib/data";
import { MS_FAB_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: "Custom MS fabrication builder",
  description:
    "Interactive MS and SS bracket and plate costing with indicative pricing for custom fabrication.",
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
        <p className="eyebrow">Custom fabrication</p>
        <h1>MS fabrication builder</h1>
        <p>
          Size blanks, holes, bends and weld length to calculate an indicative piece
          and order price.
        </p>
      </section>
      <MsFabBuilder templates={templates} />
      <FaqSection
        title="MS fabrication FAQs"
        intro="What you can size in the builder, what drives cost, and how to get a workshop quotation."
        faqs={MS_FAB_FAQS}
      />
    </>
  );
}
