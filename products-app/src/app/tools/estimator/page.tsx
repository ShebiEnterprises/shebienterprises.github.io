import Link from "next/link";
import { EstimatorTool } from "@/components/EstimatorTool";
import { getItems } from "@/lib/data";

export const metadata = {
  title: "Package price estimator",
  description:
    "Build an indicative façade/cladding material estimate using Shebi pricing (market high + 30%) with wastage, freight and GST.",
};

export default function EstimatorPage() {
  const items = getItems();
  return (
    <>
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>Estimator</span>
      </nav>
      <section className="hero">
        <p className="eyebrow">Interactive tool</p>
        <h1>Price estimator</h1>
        <p>
          Add item guides, set quantities, then layer wastage, freight and GST.
          Totals use Shebi indicative sell rates.
        </p>
      </section>
      <EstimatorTool items={items} />
    </>
  );
}
