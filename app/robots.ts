import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site";

export const dynamic = "force-static";

/* Everything may be crawled. The demo at /demo/ and the product page at /product/ keep themselves out of search with
   their own noindex tags. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
