import Link from "next/link";
import { QuoteForm } from "@/components/QuoteForm";

export const metadata = {
  title: "Request a custom product quote",
  description:
    "Request project-specific supply or fabrication pricing from Shebi Enterprises, Mumbai.",
};

export default function QuotePage() {
  return (
    <>
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>Quote</span>
      </nav>
      <section className="hero">
        <p className="eyebrow">Custom quote finder</p>
        <h1>Request an exact quote</h1>
        <p>
          Catalog rates are indicative. Send drawings, BOQ lines or estimator
          output for a formal Shebi offer including freight and lead time.
        </p>
      </section>
      <QuoteForm />
    </>
  );
}
