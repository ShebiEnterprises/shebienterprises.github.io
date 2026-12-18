import Link from "next/link";
import { QuoteForm } from "@/components/QuoteForm";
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
          for a formal offer including freight and lead time.
        </p>
      </section>
      <QuoteForm />
    </>
  );
}
