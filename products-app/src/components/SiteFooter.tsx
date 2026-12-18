import Link from "next/link";
import { getMeta } from "@/lib/data";

export function SiteFooter() {
  const meta = getMeta();
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <strong>Shebi Enterprises</strong>
          <p>Mumbai cladding, glazing &amp; façade supply · indicative catalog pricing</p>
        </div>
        <div className="site-footer__links">
          <Link href="/">Catalog</Link>
          <Link href="/tools/quote/">Request quote</Link>
          <a href="https://shebienterprises.com/contact/">Contact</a>
        </div>
      </div>
      <p className="site-footer__disclaimer">{meta.disclaimer}</p>
    </footer>
  );
}
