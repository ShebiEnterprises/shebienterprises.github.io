import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: [
      "https://shebienterprises.com/sitemap.xml",
      "https://shebienterprises.com/products/sitemap.xml",
    ],
    host: "https://shebienterprises.com",
  };
}
