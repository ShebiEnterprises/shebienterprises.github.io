import Link from "next/link";

const links = [
  { href: "/", label: "Catalog" },
  { href: "/systems/acp/", label: "Systems" },
  { href: "/tools/estimator/", label: "Estimator" },
  { href: "/tools/ms-fabrication/", label: "MS Fab" },
  { href: "/tools/quote/", label: "Quote" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-brand">
          <span className="site-brand__mark">SE</span>
          <span className="site-brand__text">
            <strong>Shebi Enterprises</strong>
            <small>Products &amp; supply library</small>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Products">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          <a href="https://shebienterprises.com/" className="site-nav__home">
            Main site
          </a>
        </nav>
      </div>
    </header>
  );
}
