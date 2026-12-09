import type { Metadata, Viewport } from "next";
import "../styles/tokens.css";
import "../styles/site.css";
import { SITE_URL } from "@/components/site";

const description = "Afterflow simulates your company. Find where AI belongs and prove it before you build.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Afterflow", template: "%s · Afterflow" },
  description,
  alternates: { canonical: "/" },
  icons: { icon: [{ url: "/design/afterflow/logo/favicon.svg", type: "image/svg+xml" }, { url: "/favicon/favicon.ico", sizes: "any" }] },
  openGraph: { type: "website", siteName: "Afterflow", title: "Afterflow", description, url: "/", images: [{ url: "/opengraph-image.png?v=2", width: 1200, height: 630, alt: "Afterflow simulates your company." }] },
  twitter: { card: "summary_large_image", title: "Afterflow", description, images: ["/opengraph-image.png?v=2"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Afterflow",
  url: SITE_URL,
  logo: `${SITE_URL}/design/afterflow/logo/mark.svg`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks the page as scripted before it paints, so text waiting to rise never flashes in place first. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
