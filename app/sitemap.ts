import type { MetadataRoute } from "next";
import { SITE_URL } from "@/components/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-09");
  return ["/", "/research/", "/research/rehearsalbench/", "/company/"].map((path) => ({ url: `${SITE_URL}${path}`, lastModified }));
}
