const OG_IMAGE = "https://shebienterprises.com/img/social/og-products.jpg";
const SITE = "https://shebienterprises.com/products";

export function productOg({
  title,
  description,
  path = "/",
}: {
  title: string;
  description: string;
  path?: string;
}) {
  const url = path.startsWith("http")
    ? path
    : `${SITE}${path.startsWith("/") ? path : `/${path}`}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url,
      siteName: "Shebi Enterprises",
      type: "website" as const,
      locale: "en_IN",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: title,
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export { OG_IMAGE, SITE };
