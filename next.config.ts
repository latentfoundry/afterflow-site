import type { NextConfig } from "next";

/* A static site: every page is exported as HTML and served by GitHub Pages. */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
