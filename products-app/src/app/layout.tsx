import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const body = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://shebienterprises.com/products"),
  title: {
    default: "Shebi Products | Façade Supply Catalog & Estimator",
    template: "%s | Shebi Products",
  },
  description:
    "Indicative product catalog for fasteners, brackets, ACP, glazing, stone cladding and custom MS fabrication. Market min/avg/max with Shebi pricing at market high + 30%.",
  openGraph: {
    title: "Shebi Products | Façade Supply Catalog",
    description:
      "Browse supply SKUs, estimate packages and request custom quotes for cladding and façade works.",
    url: "https://shebienterprises.com/products/",
    siteName: "Shebi Enterprises",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${display.variable} ${body.variable} antialiased`}>
        <div className="site-shell" style={{ fontFamily: "var(--font-manrope), sans-serif" }}>
          <style>{`:root { --font-display: var(--font-fraunces), Georgia, serif; --font-body: var(--font-manrope), system-ui, sans-serif; }`}</style>
          <SiteHeader />
          <main className="site-main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
