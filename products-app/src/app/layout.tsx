import type { Metadata, Viewport } from "next";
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

const OG_IMAGE = "https://shebienterprises.com/img/social/og-products.jpg";
const SITE_URL = "https://shebienterprises.com/products";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1b2b4b" },
    { media: "(prefers-color-scheme: dark)", color: "#1b2b4b" },
  ],
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Shebi Products | Façade Supply Catalog & Estimator Mumbai",
    template: "%s | Shebi Products",
  },
  description:
    "Shebi Enterprises product catalog for fasteners, brackets, ACP, glazing, stone cladding and custom MS fabrication. Browse indicative prices, build estimates and request a formal quote in Mumbai.",
  keywords: [
    "Shebi Enterprises products",
    "façade supply Mumbai",
    "cladding fasteners",
    "stone brackets Mumbai",
    "ACP systems",
    "glazing hardware",
    "MS fabrication estimator",
    "curtain wall materials",
    "facade price estimator",
  ],
  applicationName: "Shebi Products",
  authors: [{ name: "Shebi Enterprises", url: "https://shebienterprises.com/" }],
  creator: "Shebi Enterprises",
  publisher: "Shebi Enterprises",
  category: "construction",
  referrer: "origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  // Absolute /products paths: static export does not always prefix basePath on icons/manifest.
  manifest: `${SITE_URL}/manifest.webmanifest`,
  icons: {
    icon: [
      { url: `${SITE_URL}/favicon.ico`, sizes: "any" },
      { url: `${SITE_URL}/favicon.svg`, type: "image/svg+xml" },
      { url: `${SITE_URL}/icons/icon-32.png`, sizes: "32x32", type: "image/png" },
      { url: `${SITE_URL}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
    ],
    apple: [
      {
        url: `${SITE_URL}/apple-touch-icon.png`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: [`${SITE_URL}/favicon.ico`],
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/`,
    siteName: "Shebi Enterprises",
    title: "Shebi Products | Façade Supply Catalog & Estimator",
    description:
      "Browse façade supply SKUs, estimate packages and request custom quotes for cladding and glazing works in Mumbai.",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Shebi Enterprises Products catalog, estimator and fabrication tools",
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shebi Products | Façade Supply Catalog & Estimator",
    description:
      "Browse façade supply SKUs, estimate packages and request custom quotes for cladding and glazing works in Mumbai.",
    images: [OG_IMAGE],
  },
  appleWebApp: {
    capable: true,
    title: "Shebi Products",
    statusBarStyle: "default",
  },
  other: {
    "geo.region": "IN-MH",
    "geo.placename": "Mumbai",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://shebienterprises.com/#organization",
        name: "Shebi Enterprises",
        url: "https://shebienterprises.com/",
        logo: "https://shebienterprises.com/logo/LightTheme.svg",
        sameAs: [
          "https://www.facebook.com/shebienterprises",
          "https://www.instagram.com/shebi.enterprises",
          "https://www.linkedin.com/company/shebienterprises",
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://shebienterprises.com/products/#website",
        url: `${SITE_URL}/`,
        name: "Shebi Products",
        description:
          "Façade supply catalog, price estimator and MS fabrication tools from Shebi Enterprises.",
        publisher: { "@id": "https://shebienterprises.com/#organization" },
        inLanguage: "en-IN",
      },
    ],
  };

  return (
    <html lang="en-IN">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/css/style.css" />
        <link rel="stylesheet" href="/css/responsive.css" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
        />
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
