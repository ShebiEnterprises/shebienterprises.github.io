import Link from "next/link";
import { EstimatorTool } from "@/components/EstimatorTool";
import { FaqSection } from "@/components/FaqSection";
import { getCustomFabTemplates, getItems } from "@/lib/data";
import { ESTIMATOR_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: "Package price estimator",
  description:
    "Build an indicative façade package estimate from catalog SKUs or custom MS fabrication, with wastage, freight and GST.",
  path: "/tools/estimator/",
});

export default function EstimatorPage() {
  const items = getItems();
  const fabTemplates = getCustomFabTemplates();
  return (
    <>
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>Estimator</span>
      </nav>
      <section className="catalog-hero">
        <p className="eyebrow">Interactive tool</p>
        <h1>Price estimator</h1>
        <p>
          Add every catalog product with grade, size and hole size, or size a custom
          MS/SS fabrication, then layer wastage, freight and GST for an indicative
          package total. Connect with the team if you need drawing-based fabrication.
        </p>
      </section>
      <EstimatorTool items={items} fabTemplates={fabTemplates} />
      <FaqSection
        title="Estimator FAQs"
        intro="How variant selection, custom fabrication and indicative totals work before you request a formal quote."
        faqs={ESTIMATOR_FAQS}
      />
    </>
  );
}
