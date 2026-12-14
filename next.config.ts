import type { NextConfig } from "next";

/* A static site: every page is exported as HTML and served by GitHub Pages. */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  /* the build's stamp, which the page's own scripts carry in their addresses (components/enhance.tsx) */
  env: { NEXT_PUBLIC_BUILD: Date.now().toString(36) },
};

export default nextConfig;
