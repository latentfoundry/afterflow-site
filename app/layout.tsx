import type { Metadata, Viewport } from "next";
import "../styles/tokens.css";
import "../styles/site.css";
import { EMAIL, LINKEDIN, SITE_URL } from "@/components/site";

const description = "Afterflow builds a model of how work moves through your company and tests each AI change across thousands of simulated futures before anything is built.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Afterflow · Find where AI belongs and prove it before you build", template: "%s · Afterflow" },
  description,
  alternates: { canonical: "/" },
  // Proves ownership of the site to Bing Webmaster Tools. Bing drops the site if this tag goes.
  verification: { other: { "msvalidate.01": "FDBD8E73460E3C0C3977BA56651FE988" } },
  icons: { icon: [{ url: "/design/afterflow/logo/favicon.svg", type: "image/svg+xml" }, { url: "/favicon/favicon.ico", sizes: "any" }] },
  openGraph: { type: "website", siteName: "Afterflow", title: "Afterflow · Find where AI belongs and prove it before you build", description, url: "/", images: [{ url: "/opengraph-image.png?v=2", width: 1200, height: 630, alt: "Afterflow simulates your company." }] },
  twitter: { card: "summary_large_image", title: "Afterflow · Find where AI belongs and prove it before you build", description, images: ["/opengraph-image.png?v=2"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Afterflow",
  legalName: "Afterflow Inc.",
  url: SITE_URL,
  logo: `${SITE_URL}/design/afterflow/logo/mark.svg`,
  description: "Afterflow is an applied simulation lab building a simulation engine for enterprise operations. It builds a model of how a company's work moves, tests proposed AI changes in simulation, and scores each forecast against what happened.",
  email: EMAIL,
  address: { "@type": "PostalAddress", addressLocality: "Sydney", addressRegion: "NSW", addressCountry: "AU" },
  sameAs: [LINKEDIN],
};

const website = { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "Afterflow", url: SITE_URL, publisher: { "@id": `${SITE_URL}/#organization` } };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Marks the page as scripted before it paints, so text waiting to rise never flashes in place first. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([organization, website]) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
