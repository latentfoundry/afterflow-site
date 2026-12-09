import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Pages link with plain anchors on purpose: each page loads its scripts once, on a full page load.
      "@next/next/no-html-link-for-pages": "off",
      // The logo and favicon are SVG files served as they are.
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts"]),
]);
