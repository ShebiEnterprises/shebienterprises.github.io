import Link from "next/link";
import { EstimatorTool } from "@/components/EstimatorTool";
import { getItems } from "@/lib/data";
import { productOg } from "@/lib/seo";

export const metadata = productOg({
  title: "Package price estimator",
  description:
    "Build an indicative façade and cladding material estimate with wastage, freight and GST, then request a formal quote.",
  path: "/tools/estimator/",
});

export default function EstimatorPage() {
  const items = getItems();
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
          Choose a product, pick grade, size and other commercial options with live
          pricing, set quantities, then layer wastage, freight and GST for an
          indicative package total.
        </p>
      </section>
      <EstimatorTool items={items} />
    </>
  );
}
