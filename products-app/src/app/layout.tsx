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
    "Product catalog for fasteners, brackets, ACP, glazing, stone cladding and custom MS fabrication. Browse prices, build estimates and request a formal quote.",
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
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/css/style.css" />
        <link rel="stylesheet" href="/css/responsive.css" />
      </head>
      <body className={`${display.variable} ${body.variable} antialiased products-body`}>
        <div className="site-shell">
          <SiteHeader />
          <main className="site-main catalog-main">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
