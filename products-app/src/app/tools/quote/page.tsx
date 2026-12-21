import Link from "next/link";
import { FaqSection } from "@/components/FaqSection";
import { QuoteForm } from "@/components/QuoteForm";
import { QUOTE_FAQS } from "@/lib/pageFaqs";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: "Request a custom product quote",
  description:
    "Request project-specific supply or fabrication pricing from Shebi Enterprises, Mumbai.",
  path: "/tools/quote/",
});

export default function QuotePage() {
  return (
    <>
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>Quote</span>
      </nav>
      <section className="catalog-hero">
        <p className="eyebrow">Custom quote</p>
        <h1>Request an exact quote</h1>
        <p>
          Catalog prices are indicative. Send drawings, BOQ lines or estimator output
          for a formal offer including freight and lead time. For custom drawing-based
          fabrication, use this form or call the workshop team. For overseas shipments,
          see the{" "}
          <Link href="/export-import/">export &amp; import document guide</Link>.
        </p>
      </section>
      <QuoteForm />
      <FaqSection
        title="Quote request FAQs"
        intro="What to send, how pricing works, and what a formal Shebi offer includes."
        faqs={QUOTE_FAQS}
      />
    </>
  );
}
