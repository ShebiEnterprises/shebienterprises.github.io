import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/products",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
