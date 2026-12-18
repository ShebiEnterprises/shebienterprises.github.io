import Link from "next/link";
import { MsFabBuilder } from "@/components/MsFabBuilder";
import { getCustomFabTemplates } from "@/lib/data";

export const metadata = {
  title: "Custom MS fabrication builder",
  description:
    "Interactive MS/SS bracket and plate costing with market band and Shebi sell price at max + 30%.",
};

export default function MsFabPage() {
  const templates = getCustomFabTemplates();
  return (
    <>
      <nav className="breadcrumbs">
        <Link href="/">Products</Link>
        <span>/</span>
        <span>MS fabrication</span>
      </nav>
      <section className="hero">
        <p className="eyebrow">Custom fabrication</p>
        <h1>MS fabrication builder</h1>
        <p>
          Size blanks, holes, bends and weld length. Review min / avg / max sell
          band, then Shebi price at market-max path + 30%.
        </p>
      </section>
      <MsFabBuilder templates={templates} />
    </>
  );
}
